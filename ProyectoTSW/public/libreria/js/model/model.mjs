
/////////////////////////////////////
//
// Para iniciar base de datos:
// c:\mongodb\bin\mongod.exe -dbpath c:\data
//
// Herramientas de consola:
// c:\mongodb\bin\mongo.exe
//
/////////////////////////////////////

import mongoose from 'mongoose';

// 1. Conexión a la Base de Datos
// ... import mongoose ...

// DETECTAR SI ESTAMOS EN MODO TEST
// Buscamos si el comando que ejecutó Node incluye 'mocha'
const esTest = process.argv.some(arg => arg.includes('mocha'));

// Si es test, usamos 'libreria_test', si no, usamos 'libreria'
const dbName = esTest ? 'libreria_test' : 'libreria';

// 1. Conexión a la Base de Datos
const uri = `mongodb://127.0.0.1/${dbName}`;

console.log(`🔌 Conectando a la base de datos: ${dbName} (Modo Test: ${esTest})`);

mongoose.set('strictQuery', false);
// ... (resto del código igual)

try {
    await mongoose.connect(uri);
    console.log('✅ Conectado a MongoDB:', uri);
} catch (err) {
    console.error('❌ Error conectando a MongoDB:', err.message);
}

export const ROL = {
    ADMIN: "ADMIN",
    CLIENTE: "CLIENTE",
};

// 2. Definición de Esquemas (Schemas)

const libroSchema = new mongoose.Schema({
    isbn: { type: String, required: true, unique: true },
    titulo: { type: String, required: true },
    autores: { type: String, required: true },
    portada: { type: String },
    resumen: { type: String },
    stock: { type: Number, default: 0 },
    precio: { type: Number, required: true }
});
const Libro = mongoose.model('Libro', libroSchema);

const itemSchema = new mongoose.Schema({
    cantidad: { type: Number, default: 1 },
    libro: { type: mongoose.Schema.Types.ObjectId, ref: 'Libro' }, 
    total: Number
});

const carroSchema = new mongoose.Schema({
    items: [itemSchema],
    subtotal: { type: Number, default: 0 },
    iva: { type: Number, default: 0 },
    total: { type: Number, default: 0 }
});

const facturaSchema = new mongoose.Schema({
    numero: String,
    fecha: String,
    razonSocial: String,
    direccion: String,
    email: String,
    dni: String,
    items: [itemSchema],
    subtotal: Number,
    iva: Number,
    total: Number,
    cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' }
});
const Factura = mongoose.model('Factura', facturaSchema);

const usuarioOptions = { discriminatorKey: 'rol', collection: 'usuarios' };
const usuarioSchema = new mongoose.Schema({
    dni: { type: String, required: true, unique: true },
    nombre: String,
    apellidos: String,
    direccion: String,
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
}, usuarioOptions);

usuarioSchema.methods.verificar = function (password) {
    return this.password === password;
};

const Usuario = mongoose.model('Usuario', usuarioSchema);

const Cliente = Usuario.discriminator(ROL.CLIENTE, new mongoose.Schema({
    carro: { type: carroSchema, default: () => ({ items: [], subtotal: 0, iva: 0, total: 0 }) },
    factura: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Factura' }]
}));

const Administrador = Usuario.discriminator(ROL.ADMIN, new mongoose.Schema({}));


// 3. Clase Libreria

export class Libreria {
    
    static lastNumeroFactura = 0; 

    constructor() { }

    static genNumeroFactura() {
        this.lastNumeroFactura++;
        return String(this.lastNumeroFactura);
    }

    // --- LIBROS ---

    async getLibros() {
        return await Libro.find();
    }

    async setLibros(libros) {
        await Libro.deleteMany({});
        return await Libro.insertMany(libros); 
    }

    async addLibro(obj) {
        const existe = await Libro.findOne({ isbn: obj.isbn });
        if (existe) throw new Error(`El ISBN ${obj.isbn} ya existe`);

        const libro = new Libro(obj);
        return await libro.save();
    }

    async getLibroPorId(id) {
        if (!mongoose.Types.ObjectId.isValid(id)) return null;
        return await Libro.findById(id);
    }

    async getLibroPorIsbn(isbn) {
        return await Libro.findOne({ isbn: isbn });
    }

    async getLibroPorTitulo(titulo) {
        return await Libro.findOne({ titulo: { $regex: titulo, $options: 'i' } });
    }

    async removeLibro(id) {
        const eliminado = await Libro.findByIdAndDelete(id);
        if (!eliminado) throw new Error('Libro no encontrado');
        return eliminado;
    }

    async updateLibro(obj) {
        const actualizado = await Libro.findByIdAndUpdate(obj._id, obj, { new: true });
        if (!actualizado) throw new Error('Libro no encontrado para actualizar');
        return actualizado;
    }


    // --- USUARIOS ---

    async addUsuario(obj) {
        if (obj.rol == ROL.CLIENTE) return await this.addCliente(obj);
        if (obj.rol == ROL.ADMIN) return await this.addAdmin(obj);
        throw new Error('Rol desconocido');
    }

    async addCliente(obj) {
        const existe = await Usuario.findOne({ email: obj.email });
        if (existe) throw new Error('Correo electrónico registrado');

        const cliente = new Cliente(obj);
        if (!cliente.carro) cliente.carro = { items: [] };
        return await cliente.save();
    }

    async addAdmin(obj) {
        const existe = await Usuario.findOne({ email: obj.email });
        if (existe) throw new Error('Correo electrónico registrado');

        const admin = new Administrador(obj);
        return await admin.save();
    }

    async getClientes() {
        return await Cliente.find({ rol: ROL.CLIENTE });
    }

    async setClientes(clientes) {
        await Cliente.deleteMany({});
        for (const c of clientes) {
            await this.addCliente(c);
        }
        return await this.getClientes();
    }

    async getAdmins() {
        return await Administrador.find({ rol: ROL.ADMIN });
    }

    async setAdmins(admins) {
        await Administrador.deleteMany({});
        for (const a of admins) {
            await this.addAdmin(a);
        }
        return await this.getAdmins();
    }

    async getUsuarioPorId(id) {
        if (!mongoose.Types.ObjectId.isValid(id)) return null;
        return await Usuario.findById(id);
    }

    async getUsuarioPorEmail(email) {
        return await Usuario.findOne({ email: email });
    }
    
    async getClientePorEmail(email) {
        return await Cliente.findOne({ email: email, rol: ROL.CLIENTE });
    }

    async getUsuarioPorDni(dni) {
        return await Usuario.findOne({ dni: dni });
    }
    
    async getClientePorId(id) {
        if (!mongoose.Types.ObjectId.isValid(id)) return null;
        return await Cliente.findById(id)
            .populate({ path: 'carro.items.libro' }) 
            .populate({ 
                path: 'factura',
                populate: { path: 'items.libro' } 
            });
    }

    async updateUsuario(obj) {
        const actualizado = await Usuario.findByIdAndUpdate(obj._id, obj, { new: true });
        return actualizado;
    }

    async autenticar(obj) {
        const usuario = await Usuario.findOne({ email: obj.email });
        if (!usuario) throw new Error('Usuario no encontrado');
        if (!usuario.verificar(obj.password)) throw new Error('Contraseña incorrecta');
        if (usuario.rol !== obj.rol) throw new Error('Rol incorrecto');
        return usuario;
    }

    async registrar(obj) {
        return await this.addUsuario(obj);
    }


    // --- CARRO ---

    async addClienteCarroItem(clienteId, itemData) {
        const cliente = await Cliente.findById(clienteId);
        if (!cliente) throw new Error('Cliente no encontrado');

        const libro = await Libro.findById(itemData.libro);
        if (!libro) throw new Error('Libro no encontrado');

        const existingItemIndex = cliente.carro.items.findIndex(i => i.libro.toString() === libro._id.toString());

        if (existingItemIndex >= 0) {
            cliente.carro.items[existingItemIndex].cantidad += itemData.cantidad;
            cliente.carro.items[existingItemIndex].total = cliente.carro.items[existingItemIndex].cantidad * libro.precio;
        } else {
            cliente.carro.items.push({
                libro: libro._id,
                cantidad: itemData.cantidad,
                total: itemData.cantidad * libro.precio
            });
        }

        this.recalcularCarro(cliente.carro);
        await cliente.save();
        
        return cliente.carro.items.find(i => i.libro.toString() === libro._id.toString());
    }

    async setClienteCarroItemCantidad(clienteId, index, cantidad) {
        const cliente = await Cliente.findById(clienteId).populate('carro.items.libro');
        if (!cliente) throw new Error('Cliente no encontrado');

        if (cantidad < 0) throw new Error('Cantidad inferior a 0');

        if (cantidad === 0) {
            cliente.carro.items.splice(index, 1);
        } else {
            const item = cliente.carro.items[index];
            if (item && item.libro) {
                item.cantidad = cantidad;
                item.total = cantidad * item.libro.precio;
            }
        }

        this.recalcularCarro(cliente.carro);
        return await cliente.save();
    }

    recalcularCarro(carro) {
        carro.subtotal = carro.items.reduce((acc, item) => acc + (item.total || 0), 0);
        carro.iva = carro.subtotal * 0.21;
        carro.total = carro.subtotal + carro.iva;
    }

    async getCarroCliente(id) {
        const cliente = await this.getClientePorId(id);
        return cliente ? cliente.carro : null;
    }


    // --- FACTURAS ---

    async getFacturas() {
        return await Factura.find();
    }
    
    async getFacturaPorId(id) {
        return await Factura.findById(id).populate('items.libro');
    }

    async facturarCompraCliente(obj) {
        const cliente = await Cliente.findById(obj.cliente).populate('carro.items.libro');
        if (!cliente) throw new Error("Cliente no encontrado");
        if (cliente.carro.items.length < 1) throw new Error("No hay nada que comprar");

        const nuevaFactura = new Factura({
            ...obj,
            numero: Libreria.genNumeroFactura(),
            fecha: new Date().toISOString().split("T")[0],
            items: cliente.carro.items.map(item => ({
                cantidad: item.cantidad,
                libro: item.libro._id,
                total: item.total
            })),
            subtotal: cliente.carro.subtotal,
            iva: cliente.carro.iva,
            total: cliente.carro.total,
            cliente: cliente._id
        });

        const facturaGuardada = await nuevaFactura.save();

        cliente.factura.push(facturaGuardada._id);
        cliente.carro.items = [];
        this.recalcularCarro(cliente.carro);
        await cliente.save();

        await facturaGuardada.populate('cliente');
        return facturaGuardada;
    }

    save() { }
    load() { }
}

export const model = new Libreria();