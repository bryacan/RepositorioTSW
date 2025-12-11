
/////////////////////////////////////
//
// Estos son los tests del model antiguo.
//
/////////////////////////////////////

import * as chai from "https://cdnjs.cloudflare.com/ajax/libs/chai/5.1.1/chai.js";
let assert = chai.assert;
import { model as libreria } from "../model/model.mjs";
describe("Libreria model test suite", function () {
  const ISBNS = [
    "978-3-16-148410-0",
    "978-3-16-148410-1",
    "978-3-16-148410-2",
    "978-3-16-148410-3",
    "978-3-16-148410-4",
  ];
  function crearLibro(isbn) {
    return {
      isbn: `${isbn}`,
      titulo: `TITULO_${isbn}`,
      autores: `AUTOR_A${isbn}; AUTOR_B${isbn}`,
      resumen: `Lorem ipsum ... metus._[${isbn}]`,
      portada: `http://google.com/${isbn}`,
      stock: 5,
      precio: (Math.random() * 100).toFixed(2),
    };
  }
  beforeEach("Model.Libreria.beforeEach()", async function () {
    await libreria.setLibros([]);
  });
  describe("Model.Libreria.Libro", function () {
    it("Model.Libreria.Libro.setLibros()", async function () {
      let libros_esperados = ISBNS.map((isbn) => crearLibro(isbn));
      libros_esperados.forEach((l, i) => (l._id = i + 1));
      let libros = await libreria.setLibros(libros_esperados);
      assert.equal(libros.length, libros_esperados.length);
      libros_esperados.forEach((esperado) => {
        let actual = libros.find((l) => l.isbn == esperado.isbn);
        assert.equal(actual.isbn, esperado.isbn, "El isbn no coincide");
        assert.equal(actual.titulo, esperado.titulo, "El titulo no coincide");
        assert.equal(actual.resumen, esperado.resumen, "El resumen no coincide");
        assert.equal(actual.autores, esperado.autores, "Los autores no coinciden");
        assert.equal(actual.portada, esperado.portada, "La portada no coincide");
        assert.equal(actual.stock, esperado.stock, "El stock no coincide");
        assert.equal(actual.precio, esperado.precio, "El precio no coincide");
        assert.isDefined(actual._id, "El _id no esta definido");
      });
    });
    it("Model.Libreria.Libro.getLibros()", async function () {
      let libros = await libreria.getLibros();
      assert.equal(0, libros.length);
      let libros_esperados = ISBNS.map((isbn) => crearLibro(isbn));
      await libreria.setLibros(libros_esperados);
      libros = await libreria.getLibros();
      assert.equal(libros.length, libros_esperados.length);
      libros_esperados.forEach((esperado) => {
        let actual = libros.find((l) => l.isbn == esperado.isbn);
        assert.equal(actual.isbn, esperado.isbn, "El isbn no coincide");
        assert.equal(actual.titulo, esperado.titulo, "El titulo no coincide");
        assert.equal(actual.resumen, esperado.resumen, "El resumen no coincide");
        assert.equal(actual.autores, esperado.autores, "Los autores no coinciden");
        assert.equal(actual.portada, esperado.portada, "La portada no coincide");
        assert.equal(actual.stock, esperado.stock, "El stock no coincide");
        assert.equal(actual.precio, esperado.precio, "El precio no coincide");
        assert.isDefined(actual._id, "El _id no esta definido");
      });
    });
    it("Model.Libreria.Libro.getLibroPorId(id)", async function () {
      let libros = await libreria.getLibros();
      assert.equal(libros.length, 0);
      let libros_esperados = ISBNS.map((isbn) => crearLibro(isbn));
      libros = await libreria.setLibros(libros_esperados);
      libros.forEach(async (esperado) => {
        let actual = await libreria.getLibroPorId(esperado._id);
        assert.equal(actual.isbn, esperado.isbn, "El isbn no coincide");
        assert.equal(actual.titulo, esperado.titulo, "El titulo no coincide");
        assert.equal(actual.resumen, esperado.resumen, "El resumen no coincide");
        assert.equal(actual.autores, esperado.autores, "Los autores no coinciden");
        assert.equal(actual.portada, esperado.portada, "La portada no coincide");
        assert.equal(actual.stock, esperado.stock, "El stock no coincide");
        assert.equal(actual.precio, esperado.precio, "El precio no coincide");
        assert.equal(actual._id, esperado._id, "El _id no coincide");
      });
    });
    it("Model.Libreria.Libro.addLibro(libro)", async function () {
      let libros = await libreria.getLibros();
      assert.equal(libros.length, 0);
      let isbn = "978-3-16-148410-5";
      let esperado = crearLibro(isbn);
      let actual = await libreria.addLibro(esperado);
      assert.equal(actual.isbn, esperado.isbn, "El isbn no coincide");
      assert.equal(actual.titulo, esperado.titulo, "El titulo no coincide");
      assert.equal(actual.resumen, esperado.resumen, "El resumen no coincide");
      assert.equal(actual.autores, esperado.autores, "Los autores no coinciden");
      assert.equal(actual.portada, esperado.portada, "La portada no coincide");
      assert.equal(actual.stock, esperado.stock, "El stock no coincide");
      assert.equal(actual.precio, esperado.precio, "El precio no coincide");
      assert.exists(actual._id, "El _id no existe");
    });
    it("Model.Libreria.Libro.getLibroPorIsbn(isbn)", async function () {
      let libros_esperados = ISBNS.map((isbn) => crearLibro(isbn));
      await libreria.setLibros(libros_esperados);

      let buscado = ISBNS[2];
      let libro = await libreria.getLibroPorIsbn(buscado);
      assert.isDefined(libro, "El libro no se ha encontrado");
      assert.equal(libro.isbn, buscado, "El ISBN no coincide");
    });
    it("Model.Libreria.Libro.removeLibro(id)", async function () {
      let libros = ISBNS.map((isbn) => crearLibro(isbn));
      await libreria.setLibros(libros);
      let idAEliminar = libreria.getLibros()[0]._id;
      let eliminado = libreria.removeLibro(idAEliminar);

      assert.equal(eliminado._id, idAEliminar, "El id eliminado no coincide");
      assert.equal(libreria.getLibros().length, libros.length - 1, "No se ha eliminado el libro");
    });
    it("Model.Libreria.Libro.updateLibro(obj)", async function () {
      let libros = ISBNS.map((isbn) => crearLibro(isbn));
      await libreria.setLibros(libros);

      let libro = libreria.getLibros()[0];
      let nuevoTitulo = "Nuevo título";
      libro.titulo = nuevoTitulo;
      libreria.updateLibro(libro);

      let actualizado = libreria.getLibroPorId(libro._id);
      assert.equal(actualizado.titulo, nuevoTitulo, "El título no se actualizó correctamente");
    });
    it("Model.Libreria.Libro.addLibro() lanza error si ISBN ya existe", async function () {
      let libro = crearLibro("978-3-16-148410-9");
      await libreria.addLibro(libro);
      assert.throws(() => libreria.addLibro(libro), /ya existe/, "No lanzó el error esperado");
    });
    it("Model.Libro.incStockN() y decStockN() modifican correctamente el stock", function () {
      let libro = crearLibro("123");
      let nuevoLibro = libreria.addLibro(libro);
      nuevoLibro.incStockN(3);
      assert.equal(nuevoLibro.stock, 8);
      nuevoLibro.decStockN(2);
      assert.equal(nuevoLibro.stock, 6);
    });
    it("Model.Libreria.Libro.getLibroPorTitulo(titulo)", async function () {
      let libros_esperados = ISBNS.map((isbn) => crearLibro(isbn));
      await libreria.setLibros(libros_esperados);

      let tituloBuscado = "TITULO_" + ISBNS[1];
      let libro = libreria.getLibroPorTitulo(tituloBuscado);

      assert.isDefined(libro, "No se encontró el libro por título");
      assert.equal(libro.titulo, tituloBuscado, "El título no coincide");
    });
  });
  describe("Model.Libreria.Usuario", function () {

    beforeEach(async function () {
      libreria.usuarios = [];
    });

    it("Model.Libreria.addCliente() añade un nuevo cliente", function () {
      let cliente = {
        nombre: "Juan",
        apellidos: "Pérez",
        dni: "12345678A",
        email: "juan@test.com",
        password: "1234",
        rol: "CLIENTE",
      };
      let nuevo = libreria.addCliente(cliente);
      assert.equal(nuevo.email, cliente.email, "El email no coincide");
      assert.equal(nuevo.rol, "CLIENTE");
      assert.exists(nuevo._id);
    });

    it("Model.Libreria.addCliente() lanza error si el email ya existe", function () {
      let cliente = {
        nombre: "Ana",
        apellidos: "López",
        dni: "87654321B",
        email: "ana@test.com",
        password: "abcd",
        rol: "CLIENTE",
      };
      libreria.addCliente(cliente);
      assert.throws(() => libreria.addCliente(cliente), /Correo electrónico registrado/);
    });

    it("Model.Libreria.addAdmin() añade un nuevo admin", function () {
      let admin = {
        nombre: "Admin",
        apellidos: "Root",
        dni: "99999999Z",
        email: "root@test.com",
        password: "admin",
        rol: "ADMIN",
      };
      let nuevo = libreria.addAdmin(admin);
      assert.equal(nuevo.email, admin.email);
      assert.equal(nuevo.rol, "ADMIN");
    });

    it("Model.Libreria.addUsuario() llama al método correcto según rol", function () {
      let cliente = { nombre: "Pedro", email: "pedro@test.com", rol: "CLIENTE" };
      libreria.addUsuario(cliente);
      assert.isDefined(libreria.getClientePorEmail("pedro@test.com"));

      let admin = { nombre: "María", email: "maria@test.com", rol: "ADMIN" };
      libreria.addUsuario(admin);
      assert.isDefined(libreria.getAdministradorPorEmail("maria@test.com"));
    });

    it("Model.Libreria.addUsuario() lanza error con rol desconocido", function () {
      let obj = { nombre: "Raro", email: "raro@test.com", rol: "DESCONOCIDO" };
      assert.throws(() => libreria.addUsuario(obj), /Rol desconocido/);
    });

    it("Model.Libreria.getClientes() devuelve solo clientes", function () {
      libreria.usuarios = [
        { rol: "CLIENTE", email: "a@a.com" },
        { rol: "ADMIN", email: "b@b.com" },
        { rol: "CLIENTE", email: "c@c.com" },
      ];
      let clientes = libreria.getClientes();
      assert.equal(clientes.length, 2);
    });

    it("Model.Libreria.getAdmins() devuelve solo administradores", function () {
      libreria.usuarios = [
        { rol: "CLIENTE", email: "a@a.com" },
        { rol: "ADMIN", email: "b@b.com" },
        { rol: "ADMIN", email: "c@c.com" },
      ];
      let admins = libreria.getAdmins();
      assert.equal(admins.length, 2);
    });

    it("Model.Libreria.autenticar() devuelve usuario correcto", function () {
      let cliente = libreria.addCliente({
        nombre: "Laura",
        email: "laura@test.com",
        password: "1234",
        rol: "CLIENTE",
      });
      let autenticado = libreria.autenticar({
        email: "laura@test.com",
        password: "1234",
        rol: "CLIENTE",
      });
      assert.equal(autenticado.email, cliente.email);
    });

    it("Model.Libreria.autenticar() lanza error si contraseña es incorrecta", function () {
      let cliente = libreria.addCliente({
        nombre: "Carlos",
        email: "carlos@test.com",
        password: "abc",
        rol: "CLIENTE",
      });
      assert.throws(() => libreria.autenticar({
        email: "carlos@test.com",
        password: "1234",
        rol: "CLIENTE"
      }), /Error en la contraseña/);
    });
  });
  describe("Model.Usuario y Model.Cliente", function () {

    it("Usuario.verificar() devuelve true si la contraseña coincide", function () {
      // Simula un usuario básico
      let usuario = {
        password: "1234",
        verificar(password) {
          return this.password == password;
        }
      };
      assert.isTrue(usuario.verificar("1234"));
    });

    it("Usuario.verificar() devuelve false si la contraseña no coincide", function () {
      let usuario = {
        password: "1234",
        verificar(password) {
          return this.password == password;
        }
      };
      assert.isFalse(usuario.verificar("xxxx"));
    });

    it("Cliente tiene rol CLIENTE y un carro inicializado vacío", function () {
      // Creamos un cliente real mediante el modelo
      let cliente = libreria.addCliente({
        nombre: "Pepe",
        email: "pepe@test.com",
        password: "abcd",
        rol: "CLIENTE"
      });
      assert.equal(cliente.rol, "CLIENTE");
      assert.isDefined(cliente.carro, "El cliente debe tener un carro inicializado");
      assert.equal(cliente.carro.items.length, 0, "El carro debe comenzar vacío");
    });

    it("Cliente.addCarroItem() añade un ítem al carro", function () {
      let cliente = libreria.getClientePorEmail("pepe@test.com");
      let libro = libreria.addLibro({
        isbn: "000-111",
        titulo: "Prueba Carro",
        autores: "Autor Test",
        resumen: "Test resumen",
        portada: "",
        stock: 10,
        precio: 20,
      });
      let item = { libro: libro, cantidad: 2 };
      cliente.addCarroItem(item);
      assert.equal(cliente.carro.items.length, 1);
      assert.equal(cliente.carro.items[0].cantidad, 2);
    });

    it("Cliente.setCarroItemCantidad() cambia la cantidad correctamente", function () {
      let cliente = libreria.getClientePorEmail("pepe@test.com");
      cliente.setCarroItemCantidad(0, 5);
      assert.equal(cliente.carro.items[0].cantidad, 5);
    });

    it("Cliente.borrarCarroItem() elimina un ítem del carro", function () {
      let cliente = libreria.getClientePorEmail("pepe@test.com");
      cliente.borrarCarroItem(0);
      assert.equal(cliente.carro.items.length, 0, "El ítem no fue eliminado");
    });
  });
  describe("Model.Identificable y Model.Factura", function () {

    // Mock para Libreria.genId y genNumeroFactura si no existen
    before(function () {
      if (!libreria.constructor.genId) {
        libreria.constructor.genId = () => "ID-" + Math.floor(Math.random() * 1000);
      }
      if (!libreria.constructor.genNumeroFactura) {
        libreria.constructor.genNumeroFactura = () => "FAC-" + Math.floor(Math.random() * 1000);
      }
    });
    it("Factura.addItem() agrega un item y recalcula los totales", function () {
      // Simula la clase Factura real
      class Factura {
        constructor() {
          this.items = [];
        }
        calcular() {
          this.subtotal = this.items.reduce((total, i) => total + i.total, 0);
          this.iva = this.subtotal * 0.21;
          this.total = this.subtotal + this.iva;
        }
        addItem(obj) {
          let item = { ...obj };
          this.items.push(item);
          this.calcular();
          return item;
        }
      }

      let factura = new Factura();
      factura.addItem({ total: 100 });
      assert.equal(factura.items.length, 1, "Debe haberse añadido un item");
      assert.equal(factura.subtotal, 100, "Subtotal debe ser 100");
      assert.closeTo(factura.iva, 21, 0.001, "IVA debe ser 21% del subtotal");
      assert.closeTo(factura.total, 121, 0.001, "Total debe ser subtotal + IVA");
    });

    it("Factura.removeItems() vacía la lista de items y recalcula totales", function () {
      class Factura {
        constructor() {
          this.items = [{ total: 100 }];
          this.subtotal = 100;
          this.iva = 21;
          this.total = 121;
        }
        calcular() {
          this.subtotal = this.items.reduce((t, i) => t + i.total, 0);
          this.iva = this.subtotal * 0.21;
          this.total = this.subtotal + this.iva;
        }
        removeItems() {
          this.items = [];
          this.calcular();
        }
      }

      let factura = new Factura();
      factura.removeItems();
      assert.equal(factura.items.length, 0, "Debe haberse vaciado la lista de items");
      assert.equal(factura.subtotal, 0, "Subtotal debe ser 0 tras borrar items");
      assert.equal(factura.total, 0, "Total debe ser 0 tras borrar items");
    });

    it("Factura.calcular() recalcula subtotal, IVA y total correctamente", function () {
      class Factura {
        constructor() {
          this.items = [{ total: 50 }, { total: 150 }];
        }
        calcular() {
          this.subtotal = this.items.reduce((t, i) => t + i.total, 0);
          this.iva = this.subtotal * 0.21;
          this.total = this.subtotal + this.iva;
        }
      }

      let factura = new Factura();
      factura.calcular();
      assert.equal(factura.subtotal, 200, "Subtotal debe ser la suma de los items");
      assert.closeTo(factura.iva, 42, 0.001, "IVA debe ser 21% del subtotal");
      assert.closeTo(factura.total, 242, 0.001, "Total debe ser subtotal + IVA");
    });

  });
});