// export const ROL = {
//   ADMIN: "ADMIN",
//   CLIENTE: "CLIENTE",
// };

// class Identificable {
//   _id;
//   assignId() {
//     this._id = Libreria.genId();
//   }
// }

// export class Libreria {
//   libros = [];
//   usuarios = [];
//   static lastId = 0;
//   static lastNumeroFactura = 0;

//   constructor() { }

//   static genId() {
//     return ++this.lastId;
//   }

//   static genNumeroFactura() {
//     this.lastNumeroFactura++;
//     return String(this.lastNumeroFactura);
//   }

//   /**
//    * Libros
//    */

//   getLibros() {
//     return this.libros;
//   }

//   setLibros(libros) {
//     this.libros = [];
//     libros.forEach((l) => this.addLibro(l));
//     return this.libros; // ✅ devolvemos la lista para poder usarla en los tests    
//   }

//   addLibro(obj) {
//     if (!obj.isbn) throw new Error('El libro no tiene ISBN');
//     if (this.getLibroPorIsbn(obj.isbn)) throw new Error(`El ISBN ${obj.isbn} ya existe`)
//     let libro = new Libro();
//     Object.assign(libro, obj);
//     libro.assignId();
//     this.libros.push(libro);
//     return libro;
//   }

//   getLibroPorId(id) {
//     return this.libros.find((v) => v._id == id);
//   }

//   getLibroPorIsbn(isbn) {
//     return this.libros.find((v) => v.isbn == isbn);
//   }

//   getLibroPorTitulo(titulo) {
//     titulo = titulo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
//     return this.libros.find(
//       (v) => !!v.titulo.match(new RegExp(titulo, 'i'))
//     );
//   }

//   removeLibro(id) {
//     let libro = this.getLibroPorId(id);
//     if (!libro) throw new Error('Libro no encontrado');
//     else this.libros = this.libros.filter(l => l._id != id);
//     return libro;
//   }


//   updateLibro(obj) {
//     let libro = this.getLibroPorId(obj._id);
//     Object.assign(libro, obj);
//     return libro;
//   }

//   /**
//    * Usuario
//    */

//   addUsuario(obj) {
//     if (obj.rol == ROL.CLIENTE)
//       this.addCliente(obj);
//     else if (obj.rol == ROL.ADMIN)
//       this.addAdmin(obj);
//     else throw new Error('Rol desconocido');
//   }

//   addCliente(obj) {
//     let cliente = this.getClientePorEmail(obj.email);
//     if (cliente) throw new Error('Correo electrónico registrado');
//     cliente = new Cliente();
//     Object.assign(cliente, obj);
//     cliente.assignId();
//     this.usuarios.push(cliente);
//     this.save();
//     return cliente;
//   }

//   addAdmin(obj) {
//     let admin = new Administrador();
//     Object.assign(admin, obj)
//     admin.assignId();
//     this.usuarios.push(admin);
//     this.save();
//     return admin;
//   }

//   getClientes() {
//     return this.usuarios.filter((u) => u.rol == ROL.CLIENTE);
//   }

//   getAdmins() {
//     return this.usuarios.filter((u) => u.rol == ROL.ADMIN);
//   }

//   getUsuarioPorId(_id) {
//     return this.usuarios.find((u) => u._id == _id);
//   }

//   getUsuarioPorEmail(email) {
//     return this.usuarios.find((u) => u.email == email);
//   }

//   getUsuarioPorDni(dni) {
//     return this.usuarios.find((u) => u.dni == dni);
//   }

//   updateUsuario(obj) {
//     let usuario = this.getUsuarioPorId(obj._id);
//     Object.assign(usuario, obj);
//     return usuario;
//   }

//   getClientePorEmail(email) {
//     return this.usuarios.find(u => u.rol == ROL.CLIENTE && u.email == email);
//   }

//   getClientePorId(id) {
//     return this.usuarios.find(u => u.rol == ROL.CLIENTE && u._id == id);
//   }

//   getAdministradorPorEmail(email) {
//     return this.usuarios.find(u => u.rol == ROL.ADMIN && u.email == email);
//   }

//   autenticar(obj) {
//     let email = obj.email;
//     let password = obj.password;
//     let usuario;

//     if (obj.rol == ROL.CLIENTE) usuario = this.getClientePorEmail(email);
//     else if (obj.rol == ROL.ADMIN) usuario = this.getAdministradorPorEmail(email);
//     else throw new Error('Rol no encontrado');

//     if (!usuario) throw new Error('Usuario no encontrado');
//     else if (usuario.verificar(password)) return usuario;
//     else throw new Error('Error en la contraseña');
//   }

//   addClienteCarroItem(id, item) {
//       item.libro = this.getLibroPorId(item.libro);
      
//       // CORRECCIÓN: No asignar el resultado a 'item', solo llamar al método
//       this.getClientePorId(id).addCarroItem(item); 
      
//       this.save(); // Recomendado: Guardar cambios para persistencia
//       return item; // Devolver el item modificado
//   }

//   setClienteCarroItemCantidad(id, index, cantidad) {
//     let cliente = this.getClientePorId(id);
//     return cliente.setCarroItemCantidad(index, cantidad);
//   }

//   getCarroCliente(id) {
//     return this.getClientePorId(id).carro;
//   }
  
//   registrar(obj) {
//   if (obj.rol == ROL.CLIENTE) return this.addCliente(obj);
//   else if (obj.rol == ROL.ADMIN) return this.addAdmin(obj);
//   else throw new Error("Rol desconocido");
//   }

//   /**
//    * Factura
//    */

//   getFacturas() {
//     return this.facturas;
//   }

//   getFacturaPorId(id) {
//     return this.facturas.filter((f) => f._id == id);
//   }

//   getFacturaPorNumero(numero) {
//     return this.facturas.filter((f) => f.numero == numero);
//   }

//   facturarCompraCliente(obj) {
//     if (!obj.cliente) throw new Error("Cliente no definido");

//     // 🔹 Obtener el cliente
//     let cliente = this.getClientePorId(obj.cliente);
//     if (!cliente) throw new Error("Cliente no encontrado");
//     if (cliente.getCarro().items.length < 1)
//       throw new Error("No hay nada que comprar");

//     // 🔹 Crear factura
//     let factura = new Factura();
//     Object.assign(factura, obj);
//     factura.assignId();
//     factura.assignNumero();
//     factura.fecha = new Date().toISOString().split("T")[0]; // fecha bonita

//     // 🔹 Añadir items del carro
//     factura.items = cliente.getCarro().items.map((it) => {
//       let item = new Item();
//       Object.assign(item, it);
//       return item;
//     });
//     factura.calcular();

//     // 🔹 Asignar el cliente sin su carro (para no guardar datos redundantes)
//     factura.cliente = {
//       _id: cliente._id,
//       nombre: cliente.nombre,
//       apellidos: cliente.apellidos,
//       email: cliente.email,
//     };

//     // 🔹 Guardar la factura en el cliente
//     if (!Array.isArray(cliente.factura)) {
//       cliente.factura = [];
//     }
//     cliente.factura.push(factura);

//     // 🔹 Vaciar el carro
//     cliente.getCarro().removeItems();

//     // 🔹 Guardar todo en localStorage
//     this.save();

//     return factura;
//   }


//   removeFactura(id) {
//     let factura = this.getFacturaPorId(id);
//     if (!factura) throw new Error('Factura no encontrada');
//     this.facturas = this.facturas.filter(f => f._id != id);
//     return factura;
//   }

//   /**
//    * Persistencia
//    */  
  
//   save() {
//       if (typeof localStorage !== 'undefined') { // AÑADIR ESTE IF
//           console.log("✅ Guardando los datos en LocalStorage");
//           const data = {
//             libros: this.libros,
//             usuarios: this.usuarios,
//             lastId: Libreria.lastId,
//             lastNumeroFactura: Libreria.lastNumeroFactura      
//           };
//           localStorage.setItem("libreriaData", JSON.stringify(data));
//       }
//       // Si no estamos en el navegador, no hacemos nada (evita el error)
//   }
  
//   load() {
//     if (typeof localStorage !== 'undefined') {
//       console.log("Cargando los datos del LocalStorage...");
//       const json = localStorage.getItem("libreriaData");
//       const data = JSON.parse(json);
//       if (data.lastId) Libreria.lastId = data.lastId;
//       if (data.lastNumeroFactura) Libreria.lastNumeroFactura = data.lastNumeroFactura;
//       // Restaurar libros
//       this.libros = data.libros.map(l => {
//         let libro = new Libro();
//         Object.assign(libro, l);
//         return libro;
//       });

//       // Restaurar usuarios (clientes y admins)
//       this.usuarios = data.usuarios.map(u => {
//         let usuario;
//         if (u.rol === ROL.CLIENTE) {
//           usuario = new Cliente();
//           Object.assign(usuario, u);
//           // reconstruir el carro del cliente
//           if (u.carro) {
//             usuario.carro = new Carro();
//             usuario.carro.items = u.carro.items.map(it => {
//               let item = new Item();
//               Object.assign(item, it);
//               return item;
//             });
//             usuario.carro.calcular();
//           }
//         // 🔹 Reconstruir las facturas del cliente
//         if (u.factura && Array.isArray(u.factura)) {
//           usuario.factura = u.factura.map(f => {
//             let factura = new Factura();
//             Object.assign(factura, f);
//             factura.items = (f.items || []).map(i => {
//               let item = new Item();
//               Object.assign(item, i);
//               return item;
//             });
//             return factura;
//           });
//         } else {
//           usuario.factura = [];
//         }        
//         } else if (u.rol === ROL.ADMIN) {
//           usuario = new Administrador();
//           Object.assign(usuario, u);
//         } else {
//           usuario = new Usuario();
//           Object.assign(usuario, u);
//         }
//         return usuario;
//       });
//     }
//   }
// }

// class Libro extends Identificable {
//   isbn;
//   titulo;
//   autores;
//   portada;
//   resumen;
//   stock;
//   precio;
//   constructor() {
//     super();
//   }

//   incStockN(n) {
//     this.stock = this.stock + n;
//   }

//   decStockN(n) {
//     this.stock = this.stock - n;
//   }

//   incPrecioP(porcentaje) {
//     this.precio = this.precio * (1 + porcentaje / 100);
//   }

//   dexPrecioP(porcentaje) {
//     this.precio = this.precio * (porcentaje / 100);
//   }
// }

// class Usuario extends Identificable {
//   dni;
//   nombre;
//   apellidos;
//   direccion;
//   rol;
//   email;
//   password;

//   verificar(password) {
//     return this.password == password;
//   }
// }

// class Cliente extends Usuario {
//   carro;
//   factura = [];
//   constructor() {
//     super();
//     this.rol = ROL.CLIENTE;
//     this.carro = new Carro();
//   }


//   getCarro() {
//     return this.carro;
//   }
//   addCarroItem(item) {
//     this.carro.addItem(item);
//   }
//   setCarroItemCantidad(index, cantidad) {
//     this.getCarro().setItemCantidad(index, cantidad);
//   }
//   borrarCarroItem(index) {
//     this.carro.borrarItem(index);
//   }

// }

// class Administrador extends Usuario {
//   constructor() {
//     super();
//     this.rol = ROL.ADMIN;
//   }
// }

// class Factura extends Identificable {
//   numero;
//   fecha;
//   razonSocial;
//   direccion;
//   email;
//   dni;
//   items = [];
//   subtotal;
//   iva;
//   total;
//   cliente;

//   assignNumero() {
//     this.numero = Libreria.genNumeroFactura(); // usa el contador global
//   }

//   addItem(obj) {
//     let item = new Item();
//     Object.assign(item, obj);
//     this.items.push(item);
//     this.calcular();
//     return item;
//   }

//   removeItems() {
//     this.items = [];
//     this.calcular();
//   }

//   calcular() {
//     this.subtotal = this.items.reduce((total, i) => total + i.total, 0);
//     this.iva = this.subtotal * 0.21;
//     this.total = this.subtotal + this.iva;
//   }
// }

// class Item {
//   cantidad;
//   libro;
//   total;
//   constructor() {
//     this.cantidad = 0;
//   }

//   calcular() {
//     this.total = this.cantidad * this.libro.precio;
//   }
// }

// class Carro {
//   items;
//   subtotal;
//   iva;
//   total;
//   constructor() {
//     this.items = [];
//     this.subtotal = 0;
//     this.iva = 0;
//     this.total = 0;
//   }

//   addItem(obj) {
//     let item = this.items.find(i => i.libro._id == obj.libro._id);
//     if (!item) {
//       item = new Item();
//       Object.assign(item, obj);
//       item.calcular();
//       this.items.push(item);
//     } else {
//       item.cantidad = item.cantidad + obj.cantidad;
//       item.calcular();
//     }
//     this.calcular();
//   }

//   setItemCantidad(index, cantidad) {
//     if (cantidad < 0) throw new Error('Cantidad inferior a 0')
//     if (cantidad == 0) this.items = this.items.filter((v, i) => i != index);
//     else {
//       let item = this.items[index];
//       item.cantidad = cantidad;
//       item.calcular();
//     }
//     this.calcular();
//   }

//   removeItems() {
//     this.items = [];
//     this.calcular();
//   }

//   borrarItem(index) {
//     if (index >= 0 && index < this.items.length) {
//       this.items.splice(index, 1); // elimina el ítem por índice
//       this.calcular(); // recalcula totales
//     }
//   }
    
//   calcular() {
//     this.subtotal = this.items.reduce((total, i) => total + i.total, 0);
//     this.iva = this.subtotal * 0.21;
//     this.total = this.subtotal + this.iva;
//   }

// }
// export const model = new Libreria();


import mongoose from 'mongoose';

// 1. Conexión a la Base de Datos
const uri = 'mongodb://127.0.0.1/libreria';
mongoose.set('strictQuery', false);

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

// --- Esquema Libro ---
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


// --- Esquemas Auxiliares (Items, Carro, Factura) ---

const itemSchema = new mongoose.Schema({
    cantidad: { type: Number, default: 1 },
    libro: { type: mongoose.Schema.Types.ObjectId, ref: 'Libro' }, // Referencia a la colección Libros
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
    items: [itemSchema], // Guardamos una copia de los items
    subtotal: Number,
    iva: Number,
    total: Number,
    cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' }
});
const Factura = mongoose.model('Factura', facturaSchema);


// --- Esquema Usuario (con herencia/discriminadores) ---

const usuarioOptions = { discriminatorKey: 'rol', collection: 'usuarios' };

const usuarioSchema = new mongoose.Schema({
    dni: { type: String, required: true, unique: true },
    nombre: String,
    apellidos: String,
    direccion: String,
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    // 'rol' se gestiona automáticamente por el discriminador
}, usuarioOptions);

usuarioSchema.methods.verificar = function (password) {
    return this.password === password;
};

const Usuario = mongoose.model('Usuario', usuarioSchema);

// Cliente (hereda de Usuario y añade carro y facturas)
const Cliente = Usuario.discriminator(ROL.CLIENTE, new mongoose.Schema({
    carro: { type: carroSchema, default: () => ({ items: [], subtotal: 0, iva: 0, total: 0 }) },
    factura: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Factura' }]
}));

// Admin (hereda de Usuario)
const Administrador = Usuario.discriminator(ROL.ADMIN, new mongoose.Schema({}));


// 3. Clase Libreria (Fachada para acceder a los datos)

export class Libreria {
    
    // Contadores estáticos (Para número de factura, el ID de objeto lo gestiona Mongo)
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
        // Borra todo e inserta de nuevo (útil para tests/seed)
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
        // Validar que el ID sea un ObjectId válido para evitar errores de cast
        if (!mongoose.Types.ObjectId.isValid(id)) return null;
        return await Libro.findById(id);
    }

    async getLibroPorIsbn(isbn) {
        return await Libro.findOne({ isbn: isbn });
    }

    async getLibroPorTitulo(titulo) {
        // Devuelve un solo objeto (findOne) para coincidir con lo que esperan algunos tests
        // Búsqueda insensible a mayúsculas/minúsculas
        return await Libro.findOne({ titulo: { $regex: titulo, $options: 'i' } });
    }

    async removeLibro(id) {
        const eliminado = await Libro.findByIdAndDelete(id);
        if (!eliminado) throw new Error('Libro no encontrado');
        return eliminado;
    }

    async updateLibro(obj) {
        // { new: true } devuelve el objeto actualizado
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
        // Inicializar carro si no viene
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

    // Método para tests de limpieza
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

    // Método para tests de limpieza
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
        // Populate llena los datos referenciados (trae los objetos libro dentro del carro y las facturas)
        return await Cliente.findById(id)
            .populate({ path: 'carro.items.libro' }) 
            .populate('factura');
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
        // 1. Buscar Cliente
        const cliente = await Cliente.findById(clienteId);
        if (!cliente) throw new Error('Cliente no encontrado');

        // 2. Buscar Libro (para obtener precio real y validar)
        const libro = await Libro.findById(itemData.libro);
        if (!libro) throw new Error('Libro no encontrado');

        // 3. Lógica del carro
        // Importante: comparar con toString() porque son ObjectIds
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

        // 4. Recalcular totales y guardar
        this.recalcularCarro(cliente.carro);
        await cliente.save();
        
        // 5. Devolver el ítem específico (requerido por los tests)
        const itemGuardado = cliente.carro.items.find(i => i.libro.toString() === libro._id.toString());
        return itemGuardado; 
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
        // 1. Recuperar cliente con su carro
        const cliente = await Cliente.findById(obj.cliente).populate('carro.items.libro');
        if (!cliente) throw new Error("Cliente no encontrado");
        if (cliente.carro.items.length < 1) throw new Error("No hay nada que comprar");

        // 2. Crear Factura (copiando datos del carro)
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

        // 3. Guardar Factura
        const facturaGuardada = await nuevaFactura.save();

        // 4. Actualizar Cliente (vaciar carro, añadir referencia factura)
        cliente.factura.push(facturaGuardada._id);
        cliente.carro.items = [];
        this.recalcularCarro(cliente.carro);
        await cliente.save();

        // 5. Populate del cliente en la factura para devolverlo completo (requerido por tests)
        await facturaGuardada.populate('cliente');

        return facturaGuardada;
    }

    // Métodos vacíos para compatibilidad con código antiguo si lo hubiera
    save() { }
    load() { }
}

// Exportamos una instancia única
export const model = new Libreria();