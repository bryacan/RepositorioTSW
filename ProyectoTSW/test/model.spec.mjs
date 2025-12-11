
/////////////////////////////////////
//
// Para ejecutar:
// Comentar el seed del app.mjs -> npm run test-model
//
/////////////////////////////////////

import { assert } from 'chai';
import { model as libreria } from "../public/libreria/js/model/model.mjs";
import mongoose from 'mongoose';

describe("Libreria Model (Tests Completos Mongoose)", function () {
  
  this.timeout(10000); // Dar tiempo a Mongo

  // --- Datos de prueba ---
  const ISBNS = [
    "978-3-16-148410-0", "978-3-16-148410-1", 
    "978-3-16-148410-2", "978-3-16-148410-3", "978-3-16-148410-4"
  ];

  function crearLibro(isbn) {
    return {
      isbn: `${isbn}`,
      titulo: `TITULO_${isbn}`,
      autores: `AUTOR_${isbn}`,
      resumen: `Resumen ${isbn}`,
      portada: `http://img.com/${isbn}`,
      stock: 5,
      precio: 25.50
    };
  }

  // --- Limpieza ---
  beforeEach(async function () {
    await libreria.setLibros([]);
    await libreria.setClientes([]);
    await libreria.setAdmins([]);
    // Limpieza manual de facturas
    if (mongoose.connection.collections.facturas) {
        await mongoose.connection.collections.facturas.deleteMany({});
    }
  });

  after(async function () {
    await mongoose.disconnect();
  });

  // =========================================================
  // BLOQUE 1: LIBROS (10 tests originales adaptados)
  // =========================================================
  describe("Model.Libreria.Libro", function () {

    it("setLibros(): Guarda y reemplaza la colección", async function () {
      let libros_esperados = ISBNS.map(isbn => crearLibro(isbn));
      let libros = await libreria.setLibros(libros_esperados);
      
      assert.equal(libros.length, libros_esperados.length);
      libros_esperados.forEach(esperado => {
        let actual = libros.find(l => l.isbn == esperado.isbn);
        assert.equal(actual.titulo, esperado.titulo);
        assert.isDefined(actual._id);
      });
    });

    it("getLibros(): Recupera todos los libros", async function () {
      let inicial = await libreria.getLibros();
      assert.equal(inicial.length, 0);

      let libros_esperados = ISBNS.map(isbn => crearLibro(isbn));
      await libreria.setLibros(libros_esperados);
      
      let finales = await libreria.getLibros();
      assert.equal(finales.length, libros_esperados.length);
    });

    it("getLibroPorId(id): Recupera un libro específico", async function () {
      let libros = await libreria.setLibros(ISBNS.map(crearLibro));
      
      for (const esperado of libros) {
        let actual = await libreria.getLibroPorId(esperado._id);
        assert.equal(actual.isbn, esperado.isbn);
        assert.equal(actual._id.toString(), esperado._id.toString());
      }
    });

    it("addLibro(libro): Añade un libro individual", async function () {
      let libro = crearLibro("978-NUEVO");
      let guardado = await libreria.addLibro(libro);
      
      assert.equal(guardado.isbn, libro.isbn);
      assert.isDefined(guardado._id);
      
      let enBD = await libreria.getLibroPorId(guardado._id);
      assert.equal(enBD.titulo, libro.titulo);
    });

    it("getLibroPorIsbn(isbn): Busca por ISBN", async function () {
      await libreria.addLibro(crearLibro("978-BUSCAR"));
      let encontrado = await libreria.getLibroPorIsbn("978-BUSCAR");
      assert.isNotNull(encontrado);
      assert.equal(encontrado.isbn, "978-BUSCAR");
    });

    it("removeLibro(id): Elimina un libro", async function () {
      let guardado = await libreria.addLibro(crearLibro("978-BORRAR"));
      await libreria.removeLibro(guardado._id);
      
      let buscar = await libreria.getLibroPorId(guardado._id);
      assert.isNull(buscar);
    });

    it("updateLibro(obj): Actualiza datos", async function () {
      let guardado = await libreria.addLibro(crearLibro("978-EDITAR"));
      
      // Mongoose necesita el objeto plano o modificar el documento y salvar
      let aEditar = { ...guardado.toObject(), titulo: "TITULO EDITADO" };
      let actualizado = await libreria.updateLibro(aEditar);
      
      assert.equal(actualizado.titulo, "TITULO EDITADO");
    });

    it("addLibro(): Lanza error si ISBN ya existe", async function () {
      let libro = crearLibro("978-REPETIDO");
      await libreria.addLibro(libro);
      
      try {
        await libreria.addLibro(libro);
        assert.fail("Debería haber fallado");
      } catch (e) {
        assert.include(e.message, "ya existe");
      }
    });

    it("getLibroPorTitulo(titulo): Busca por texto parcial", async function () {
      await libreria.addLibro(crearLibro("978-TITULO-TEST"));
      let encontrado = await libreria.getLibroPorTitulo("TITULO_978");
      assert.isNotNull(encontrado);
      assert.include(encontrado.titulo, "TITULO");
    });

    // Test adaptado: En Mongoose no solemos tener métodos incStockN en el modelo, 
    // sino que actualizamos el objeto. Verificamos que se puede actualizar el stock.
    it("Gestión de Stock: Se puede modificar el stock", async function () {
      let libro = await libreria.addLibro(crearLibro("978-STOCK"));
      assert.equal(libro.stock, 5);
      
      libro.stock += 3;
      let actualizado = await libreria.updateLibro(libro);
      assert.equal(actualizado.stock, 8);
      
      libro.stock -= 2;
      actualizado = await libreria.updateLibro(libro);
      assert.equal(actualizado.stock, 6);
    });
  });

  // =========================================================
  // BLOQUE 2: USUARIOS (9 tests originales adaptados)
  // =========================================================
  describe("Model.Libreria.Usuario", function () {

    it("addCliente(): Añade cliente", async function () {
      let c = { dni:"1A", nombre:"N", email:"c@c.com", password:"p", rol:"CLIENTE" };
      let nuevo = await libreria.addCliente(c);
      assert.equal(nuevo.email, c.email);
      assert.equal(nuevo.rol, "CLIENTE");
    });

    it("addCliente(): Error si email existe", async function () {
      let c = { dni:"1A", nombre:"N", email:"rep@c.com", password:"p", rol:"CLIENTE" };
      await libreria.addCliente(c);
      try {
        await libreria.addCliente({ ...c, dni: "2B" }); // Mismo email
        assert.fail("Debería fallar");
      } catch (e) {
        assert.include(e.message, "registrado");
      }
    });

    it("addAdmin(): Añade administrador", async function () {
      let a = { dni:"9Z", nombre:"Adm", email:"a@a.com", password:"p", rol:"ADMIN" };
      let nuevo = await libreria.addAdmin(a);
      assert.equal(nuevo.rol, "ADMIN");
    });

    it("addUsuario(): Llama al método correcto según rol", async function () {
      await libreria.addUsuario({ dni:"1C", nombre:"C", email:"cl@t.com", password:"p", rol:"CLIENTE" });
      await libreria.addUsuario({ dni:"2A", nombre:"A", email:"ad@t.com", password:"p", rol:"ADMIN" });
      
      let cliente = await libreria.getClientePorEmail("cl@t.com");
      let admin = await libreria.getUsuarioPorEmail("ad@t.com"); // Mongoose busca en colección usuarios
      
      assert.isNotNull(cliente);
      assert.equal(admin.rol, "ADMIN");
    });

    it("addUsuario(): Error con rol desconocido", async function () {
      try {
        await libreria.addUsuario({ rol: "HACKER" });
        assert.fail();
      } catch (e) {
        assert.include(e.message, "Rol desconocido");
      }
    });

    it("getClientes(): Devuelve solo clientes", async function () {
      await libreria.addCliente({ dni:"1C", email:"c1@t.com", password:"p", rol:"CLIENTE" });
      await libreria.addAdmin({ dni:"1A", email:"a1@t.com", password:"p", rol:"ADMIN" });
      
      let clientes = await libreria.getClientes();
      assert.equal(clientes.length, 1);
      assert.equal(clientes[0].email, "c1@t.com");
    });

    it("getAdmins(): Devuelve solo administradores", async function () {
      await libreria.addCliente({ dni:"1C", email:"c1@t.com", password:"p", rol:"CLIENTE" });
      await libreria.addAdmin({ dni:"1A", email:"a1@t.com", password:"p", rol:"ADMIN" });
      
      let admins = await libreria.getAdmins();
      assert.equal(admins.length, 1);
      assert.equal(admins[0].email, "a1@t.com");
    });

    it("autenticar(): Login correcto", async function () {
      await libreria.addCliente({ dni:"1C", email:"login@t.com", password:"123", rol:"CLIENTE" });
      let u = await libreria.autenticar({ email:"login@t.com", password:"123", rol:"CLIENTE" });
      assert.equal(u.email, "login@t.com");
    });

    it("autenticar(): Error contraseña incorrecta", async function () {
      await libreria.addCliente({ dni:"1C", email:"bad@t.com", password:"123", rol:"CLIENTE" });
      try {
        await libreria.autenticar({ email:"bad@t.com", password:"MAL", rol:"CLIENTE" });
        assert.fail();
      } catch (e) {
        assert.include(e.message, "Contraseña incorrecta");
      }
    });
  });

  // =========================================================
  // BLOQUE 3: LÓGICA DE NEGOCIO (Carro y Facturas)
  // =========================================================
  describe("Model.Lógica (Usuario/Carro/Factura)", function () {

    it("Usuario.verificar(): Comprueba password", async function () {
      let u = await libreria.addCliente({ dni:"1C", email:"pass@t.com", password:"clave", rol:"CLIENTE" });
      // El método verificar está definido en el esquema Mongoose
      assert.isTrue(u.verificar("clave"));
      assert.isFalse(u.verificar("otra"));
    });

    it("Cliente tiene carro vacío al crear", async function () {
      let u = await libreria.addCliente({ dni:"2C", email:"new@t.com", password:"p", rol:"CLIENTE" });
      assert.isDefined(u.carro);
      assert.equal(u.carro.items.length, 0);
    });

    it("addClienteCarroItem(): Añade ítem al carro", async function () {
      let l = await libreria.addLibro(crearLibro("CARRO-1"));
      let c = await libreria.addCliente({ dni:"3C", email:"carro@t.com", password:"p", rol:"CLIENTE" });
      
      await libreria.addClienteCarroItem(c._id, { libro: l._id, cantidad: 2 });
      
      let carro = await libreria.getCarroCliente(c._id);
      assert.equal(carro.items.length, 1);
      assert.equal(carro.items[0].cantidad, 2);
    });

    it("setClienteCarroItemCantidad(): Modifica cantidad", async function () {
      let l = await libreria.addLibro(crearLibro("CARRO-2"));
      let c = await libreria.addCliente({ dni:"4C", email:"mod@t.com", password:"p", rol:"CLIENTE" });
      await libreria.addClienteCarroItem(c._id, { libro: l._id, cantidad: 1 });
      
      await libreria.setClienteCarroItemCantidad(c._id, 0, 5); // Índice 0 a 5 uds
      
      let carro = await libreria.getCarroCliente(c._id);
      assert.equal(carro.items[0].cantidad, 5);
    });

    it("Borrar item del carro (cantidad 0)", async function () {
      let l = await libreria.addLibro(crearLibro("CARRO-3"));
      let c = await libreria.addCliente({ dni:"5C", email:"del@t.com", password:"p", rol:"CLIENTE" });
      await libreria.addClienteCarroItem(c._id, { libro: l._id, cantidad: 1 });
      
      await libreria.setClienteCarroItemCantidad(c._id, 0, 0); // Cantidad 0 = borrar
      
      let carro = await libreria.getCarroCliente(c._id);
      assert.equal(carro.items.length, 0);
    });

    // Test de FACTURA completo (simula addItem, removeItems, calcular)
    it("facturarCompraCliente(): Genera factura, calcula totales y vacía carro", async function () {
      let l = await libreria.addLibro(crearLibro("FACTURA")); // Precio 25.50
      let c = await libreria.addCliente({ dni:"6C", email:"fac@t.com", password:"p", rol:"CLIENTE" });
      
      // 1. Añadimos items (addItem)
      await libreria.addClienteCarroItem(c._id, { libro: l._id, cantidad: 2 });
      
      // 2. Facturamos (calcular + generar factura)
      let factura = await libreria.facturarCompraCliente({ cliente: c._id });
      
      assert.isDefined(factura._id);
      assert.equal(factura.items.length, 1);
      
      // Verificamos cálculos (2 * 25.50 = 51.00 + IVA)
      let subtotal = 51.00;
      let iva = subtotal * 0.21;
      let total = subtotal + iva;
      
      assert.closeTo(factura.subtotal, subtotal, 0.01);
      assert.closeTo(factura.iva, iva, 0.01);
      assert.closeTo(factura.total, total, 0.01);

      // 3. Verificar que vacía el carro (removeItems)
      let carro = await libreria.getCarroCliente(c._id);
      assert.equal(carro.items.length, 0);
    });

  });
});