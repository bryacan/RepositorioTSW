
/////////////////////////////////////
//
// Para ejecutar:
// Comentar el seed del app.mjs -> npm run test-rest
//
/////////////////////////////////////

import * as chaiModule from "chai";
import chaiHttp from "chai-http";
const chai = chaiModule.use(chaiHttp);
const assert = chai.assert;

const URL = '/api';

import { app } from "../app.mjs";

import { crearLibro } from "../public/libreria/js/model/seeder.mjs";
import { crearCliente } from "../public/libreria/js/model/seeder.mjs";
import { crearAdmin } from "../public/libreria/js/model/seeder.mjs";

const ISBNS = ['978-3-16-148410-0', '978-3-16-148410-1', '978-3-16-148410-2', '978-3-16-148410-3', '978-3-16-148410-4'];
const C_DNIS = ['00000000C', '00000001C', '00000002C', '00000003C', '00000004C'];
const A_DNIS = ['00000000A', '00000001A', '00000002A', '00000003A', '00000004A'];

describe("REST libreria", function () {
  describe("libros", function () {
    // 1. Test PUT /api/libros
    it(`PUT ${URL}/libros`, async () => {
      let requester = chai.request.execute(app).keepOpen();
      let request = requester.get(`/api/libros`);
      let response = await request.send();
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      let libros = response.body;
      assert.equal(0, libros.length);
      
      let libros_entrada = ISBNS.map(isbn => crearLibro(isbn));
      
      request = requester.put(`/api/libros`);
      response = await request.send(libros_entrada);
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      let libros_obtenidos = response.body;

      assert.equal(libros_entrada.length, libros_obtenidos.length);
      libros_entrada.forEach(esperado => {
        
        let actual = libros_obtenidos.find(l => l.isbn == esperado.isbn);
        
        assert.isDefined(actual, "No se encontró el libro con ISBN " + esperado.isbn);
        assert.equal(esperado.isbn, actual.isbn, "El isbn no coincide");
        assert.equal(esperado.titulo, actual.titulo, "El titulo no coincide");
        assert.equal(esperado.resumen, actual.resumen, "El resumen no coincide");
        assert.equal(esperado.autores, actual.autores, "Los autores no coinciden");
        assert.equal(esperado.portada, actual.portada, "La portada no coincide");
        assert.equal(esperado.stock, actual.stock, "El stock no coincide");
        assert.closeTo(Number(esperado.precio), Number(actual.precio), 0.01, "El precio no coincide"); 
        assert.isDefined(actual._id, "El _id debe estar definido");
      });
      requester.close();

    });

    beforeEach(async function () {
        // Ejecuta PUT /api/libros (para limpieza antes de cada test)
      let requester = chai.request.execute(app).keepOpen();
      let request = requester.put(`/api/libros`);
      let response = await request.send([]);
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      requester.close();
    });
    
    // 2. Test GET /api/libros
    it(`GET ${URL}/libros`, async () => {
      let requester = chai.request.execute(app).keepOpen();
      let request = requester.get(`/api/libros`);
      let response = await request.send();
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      let libros = response.body;
      assert.equal(0, libros.length);
      let libros_esperados = ISBNS.map(isbn => crearLibro(isbn));
      request = requester.put(`/api/libros`);
      await request.send(libros_esperados);
      request = requester.get(`/api/libros`);
      response = await request.send();
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      libros = response.body;
      assert.equal(libros_esperados.length, libros.length);
      libros_esperados.forEach(esperado => {
        let actual = libros.find(l => l.isbn == esperado.isbn);
        assert.equal(esperado.isbn, actual.isbn, "El isbn no coincide");
        assert.equal(esperado.titulo, actual.titulo, "El titulo no coincide");
        assert.equal(esperado.resumen, actual.resumen, "El resumen no coincide");
        assert.equal(esperado.autores, actual.autores, "Los autores no coinciden");
        assert.equal(esperado.portada, actual.portada, "La portada no coincide");
        assert.equal(esperado.stock, actual.stock, "El stock no coincide");
        assert.equal(esperado.precio, actual.precio, "El precio no coincide");
        assert.isDefined(actual._id, "El _id no esta definido");
      });
      requester.close();
    });

    // 3. Test GET /api/libros/:id
    it(`GET ${URL}/libros/:id`, async () => {
      let requester = chai.request.execute(app).keepOpen();
      let request = requester.get(`/api/libros`);
      let response = await request.send();
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      let libros = response.body;
      assert.equal(0, libros.length);
      libros = ISBNS.map(isbn => crearLibro(isbn));
      request = requester.put(`/api/libros`);
      response = await request.send(libros);
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      libros = response.body;
      let responses = libros.map(async esperado => {
        request = requester.get(`/api/libros/${esperado._id}`);
        response = await request.send();
        assert.equal(response.status, 200);
        assert.isTrue(response.ok);
        let actual = response.body;
        assert.equal(esperado.isbn, actual.isbn, "El isbn no coincide");
        assert.equal(esperado.titulo, actual.titulo, "El titulo no coincide");
        assert.equal(esperado.resumen, actual.resumen, "El resumen no coincide");
        assert.equal(esperado.autores, actual.autores, "Los autores no coinciden");
        assert.equal(esperado.portada, actual.portada, "La portada no coincide");
        assert.equal(esperado.stock, actual.stock, "El stock no coincide");
        assert.equal(esperado.precio, actual.precio, "El precio no coincide");
        assert.equal(esperado._id, actual._id, "El _id no coincide");
      });
      await Promise.all(responses);
      requester.close();
    });

    // 4. Test POST /api/libros
    it(`POST ${URL}/libros crea un libro`, async () => {
      let requester = chai.request.execute(app).keepOpen();

      const libro = {
        isbn: "123-POST",
        titulo: "Libro POST",
        autores: "Autor POST",
        portada: "",
        resumen: "Test",
        stock: 10,
        precio: 20
      };

      let res = await requester.post(`/api/libros`).send(libro);

      assert.equal(res.status, 200);
      assert.equal(res.body.isbn, libro.isbn);
      assert.isDefined(res.body._id);

      requester.close();
    });

    // 5. Test DELETE /api/libros/:id
    it(`DELETE ${URL}/libros/:id elimina un libro`, async () => {
      let requester = chai.request.execute(app).keepOpen();

      let lib = crearLibro("978-DEL");
      let r = await requester.put(`/api/libros`).send([lib]);
      let id = r.body[0]._id;

      r = await requester.delete(`/api/libros/${id}`).send();
      assert.equal(r.status, 200);
      
      r = await requester.get(`/api/libros/${id}`).send();
      assert.equal(r.status, 404);

      requester.close();
    });

    // 6. Test GET /api/libros?isbn=
    it(`GET ${URL}/libros?isbn= busca por ISBN`, async () => {
      let requester = chai.request.execute(app).keepOpen();

      const lib = crearLibro("ISBN-BUSCAR");
      await requester.put(`/api/libros`).send([lib]);

      let res = await requester
        .get(`/api/libros`)
        .query({ isbn: "ISBN-BUSCAR" });

      assert.equal(res.status, 200);
      assert.equal(res.body.isbn, "ISBN-BUSCAR");

      requester.close();
    });
    
    // 7. Test GET /api/libros?titulo=
    it(`GET ${URL}/libros?titulo= busca por título`, async () => {
      let requester = chai.request.execute(app).keepOpen();

      const lib = crearLibro("TITULO-BUSCAR");
      lib.titulo = "El Quijote de la Mancha";

      await requester.put(`/api/libros`).send([lib]);

      let res = await requester
        .get(`/api/libros`)
        .query({ titulo: "Quijote" });

      assert.equal(res.status, 200);
      assert.equal(res.body.titulo, lib.titulo);

      requester.close();
    });

    // 8. Test PUT /api/libros/:id
    it(`PUT ${URL}/libros/:id actualiza un libro`, async () => {
      let requester = chai.request.execute(app).keepOpen();

      let libro = crearLibro("978-UPD");
      let r = await requester.put(`/api/libros`).send([libro]);
      let id = r.body[0]._id;

      r = await requester.put(`/api/libros/${id}`).send({ titulo: "Nuevo título" });
      assert.equal(r.status, 200);
      assert.equal(r.body.titulo, "Nuevo título");

      requester.close();
    });

  });

  describe("clientes", function () {
    beforeEach(async function () {
        // Ejecuta PUT /api/clientes (para limpieza antes de cada test)
        let requester = chai.request.execute(app).keepOpen();
        let request = requester.put(`${URL}/clientes`);
        let response = await request.send([]);
        assert.equal(response.status, 200, "Falló la limpieza de clientes (PUT /api/clientes)");
        requester.close();
    });

    // 9. Test GET /api/clientes
    it(`GET ${URL}/clientes`, async () => {
      let requester = chai.request.execute(app).keepOpen();
       
      let request = requester.get(`${URL}/clientes`);
      let response = await request.send();
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      let clientes = response.body;
      assert.equal(0, clientes.length);
      
      let clientes_esperados = C_DNIS.map(dni => crearCliente(dni));
      request = requester.put(`${URL}/clientes`);
      await request.send(clientes_esperados);
      
      request = requester.get(`${URL}/clientes`);
      response = await request.send();
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      clientes = response.body;
      
      assert.equal(clientes_esperados.length, clientes.length);
      clientes_esperados.forEach(esperado => {
        let actual = clientes.find(c => c.dni == esperado.dni);
        assert.equal(esperado.dni, actual.dni, "El DNI no coincide");
        assert.equal(esperado.nombre, actual.nombre, "El nombre no coincide");
        assert.equal(esperado.apellidos, actual.apellidos, "Los apellidos no coinciden");
        assert.equal(esperado.email, actual.email, "El email no coincide");
        assert.isDefined(actual._id, "El _id no está definido");
      });

      requester.close();
    });

    // 10. Test POST /api/clientes
    it(`POST ${URL}/clientes`, async () => {
      let requester = chai.request.execute(app).keepOpen();
      
      let request = requester.get(`${URL}/clientes`);
      let response = await request.send();
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      let clientes = response.body;
      assert.equal(0, clientes.length);
      
      let clientes_esperados = C_DNIS.map(dni => crearCliente(dni));
      request = requester.put(`${URL}/clientes`);
      await request.send(clientes_esperados);

      
      let nuevo_cliente = crearCliente('00000005C');
      request = requester.post(`${URL}/clientes`);
      response = await request.send(nuevo_cliente);

      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      let actual = response.body;
      assert.equal(nuevo_cliente.dni, actual.dni, "El DNI no coincide");
      assert.equal(nuevo_cliente.nombre, actual.nombre, "El nombre no coincide");
      assert.equal(nuevo_cliente.apellidos, actual.apellidos, "Los apellidos no coinciden");
      assert.equal(nuevo_cliente.email, actual.email, "El email no coincide");
      assert.isDefined(actual._id, "El _id no está definido");

      requester.close();
    });
    
    // 11. Test GET /api/clientes/:id
    it(`GET ${URL}/clientes/:id`, async () => {
      let requester = chai.request.execute(app).keepOpen();
      
      let request = requester.get(`${URL}/clientes`);
      let response = await request.send();
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      let clientes = response.body;
      assert.equal(0, clientes.length);
      
      let clientes_esperados = C_DNIS.map(dni => crearCliente(dni));
      request = requester.put(`${URL}/clientes`);
      response = await request.send(clientes_esperados);
      assert.equal(response.status, 200);
      clientes = response.body;
      
      let responses = clientes.map(async esperado => {
        request = requester.get(`${URL}/clientes/${esperado._id}`);
        response = await request.send();
        assert.equal(response.status, 200);
        assert.isTrue(response.ok);
        let actual = response.body;
        assert.equal(esperado.dni, actual.dni, "El DNI no coincide");
        assert.equal(esperado.nombre, actual.nombre, "El nombre no coincide");
        assert.equal(esperado.apellidos, actual.apellidos, "Los apellidos no coinciden"); 
        assert.equal(esperado.email, actual.email, "El email no coincide");
        assert.equal(esperado._id, actual._id, "El _id no coincide");
      });

      await Promise.all(responses);
      requester.close();
    });
    
    // 12. Test GET /api/clientes?email=
    it(`GET ${URL}/clientes?email= busca por email`, async () => {
        let requester = chai.request.execute(app).keepOpen();

        const clienteEsperado = crearCliente("EMAIL-BUSCAR");
        clienteEsperado.email = "test@busqueda.com";
        await requester.put(`${URL}/clientes`).send([clienteEsperado]);

        let res = await requester
          .get(`${URL}/clientes`)
          .query({ email: "test@busqueda.com" });

        assert.equal(res.status, 200);
        assert.equal(res.body.email, clienteEsperado.email, "El email del cliente encontrado no coincide");

        requester.close();
      });    

    // 13. Test GET /api/clientes?dni=
    it(`GET ${URL}/clientes?dni= busca por DNI`, async () => {
      let requester = chai.request.execute(app).keepOpen();

      const clienteEsperado = crearCliente("DNI-BUSCAR");
      clienteEsperado.dni = "11111111D";
      await requester.put(`${URL}/clientes`).send([clienteEsperado]);

      let res = await requester
        .get(`${URL}/clientes`)
        .query({ dni: "11111111D" });

      assert.equal(res.status, 200);
      assert.equal(res.body.dni, clienteEsperado.dni, "El DNI del cliente encontrado no coincide");
      assert.equal(res.body.rol, 'CLIENTE', "El rol debe ser CLIENTE");

      requester.close();
    });
  });

  describe("administradores", function () {
    beforeEach(async function () {
        // Ejecuta PUT /api/admins (para limpieza antes de cada test)
        let requester = chai.request.execute(app).keepOpen();
        let request = requester.put(`${URL}/admins`);
        let response = await request.send([]);
        assert.equal(response.status, 200, "Falló la limpieza de administradores (PUT /api/admins)");
        requester.close();
    });    
    // 14. Test GET /api/admins
    it(`GET ${URL}/admins`, async () => {
      let requester = chai.request.execute(app).keepOpen();
      
      let request = requester.get(`${URL}/admins`);
      let response = await request.send();
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      let admins = response.body;
      assert.equal(0, admins.length);
      
      let admins_esperados = A_DNIS.map(dni => crearAdmin(dni));
      request = requester.put(`${URL}/admins`);
      await request.send(admins_esperados);
      
      request = requester.get(`${URL}/admins`);
      response = await request.send();
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      admins = response.body;
      
      assert.equal(admins_esperados.length, admins.length);
      admins_esperados.forEach(esperado => {
        let actual = admins.find(a => a.dni == esperado.dni);
        assert.equal(esperado.dni, actual.dni, "El DNI no coincide");
        assert.equal(esperado.nombre, actual.nombre, "El nombre no coincide");
        assert.equal(esperado.apellidos, actual.apellidos, "Los apellidos no coinciden");
        assert.equal(esperado.email, actual.email, "El email no coincide");
        assert.isDefined(actual._id, "El _id no está definido");
      });

      requester.close();
    });        
  });

  describe("usuarios (registro + autenticar)", function () {
    beforeEach(async function () {
        // Ejecuta PUT /api/clientes y PUT /api/admins (para limpieza antes de cada test)
        let requester = chai.request.execute(app).keepOpen();
        await requester.put(`${URL}/clientes`).send([]);
        await requester.put(`${URL}/admins`).send([]);
        requester.close();
    });

    // 15. Test POST /api/usuarios (Registro)
    it(`POST ${URL}/usuarios registra cliente y admin`, async () => {
      let requester = chai.request.execute(app).keepOpen();

      const cliente = {
        dni: "99999999C",
        nombre: "ClienteTest",
        apellidos: "Apellidos",
        email: "cliente@test.com",
        password: "1234",
        rol: "CLIENTE"
      };

      const admin = {
        dni: "88888888A",
        nombre: "AdminTest",
        apellidos: "Apellidos",
        email: "admin@test.com",
        password: "admin",
        rol: "ADMIN"
      };

      let res = await requester.post(`${URL}/usuarios`).send(cliente);
      assert.equal(res.status, 200);
      assert.equal(res.body.email, cliente.email);
      assert.isDefined(res.body._id);

      res = await requester.post(`${URL}/usuarios`).send(admin);
      assert.equal(res.status, 200);
      assert.equal(res.body.email, admin.email);
      assert.isDefined(res.body._id);

      requester.close();
    });

    // 16. Test POST /api/usuarios/autenticar
    it(`POST ${URL}/usuarios/autenticar autentica correctamente y falla con mal pass o usuario`, async () => {
      let requester = chai.request.execute(app).keepOpen();

      const cliente = {
        dni: "77777777C",
        nombre: "ClienteAuth",
        apellidos: "Apellidos",
        email: "cliente.auth@test.com",
        password: "passcliente",
        rol: "CLIENTE"
      };
      
      let res = await requester.post(`${URL}/usuarios`).send(cliente);
      assert.equal(res.status, 200);
      
      res = await requester.post(`${URL}/usuarios/autenticar`).send({ email: cliente.email, password: cliente.password, rol: "CLIENTE" });
      assert.equal(res.status, 200);
      assert.equal(res.body.email, cliente.email);
      
      res = await requester.post(`${URL}/usuarios/autenticar`).send({ email: cliente.email, password: "wrong", rol: "CLIENTE" });
      assert.equal(res.status, 401);
      
      res = await requester.post(`${URL}/usuarios/autenticar`).send({ email: "noexiste@test.com", password: "x", rol: "CLIENTE" });
      assert.equal(res.status, 401);

      requester.close();
    });

    // 17. Test PUT /api/usuarios/:id
    it(`PUT ${URL}/usuarios/:id actualiza un usuario (Admin/Cliente)`, async () => {
      let requester = chai.request.execute(app).keepOpen();
      const usuarioOriginal = crearAdmin("66666666A");
      usuarioOriginal.email = "a_update@test.com";
      
      let res = await requester.post(`${URL}/usuarios`).send(usuarioOriginal);
      const userId = res.body._id;
      
      const nuevoNombre = "Admin Nuevo Nombre";
      const nuevaDireccion = "Nueva Calle, 123";
      res = await requester.put(`${URL}/usuarios/${userId}`).send({
        nombre: nuevoNombre,
        direccion: nuevaDireccion
      });

      assert.equal(res.status, 200, "Debe actualizar correctamente el usuario");
      assert.equal(res.body.nombre, nuevoNombre, "El nombre debe estar actualizado");
      assert.equal(res.body.direccion, nuevaDireccion, "La dirección debe estar actualizada");
      assert.equal(res.body.rol, "ADMIN", "El rol no debe cambiar");

      requester.close();
    });

    // 18. Test GET /api/usuarios/:id
    it(`GET ${URL}/usuarios/:id devuelve un usuario (Admin/Cliente)`, async () => {
      let requester = chai.request.execute(app).keepOpen();
      const clienteOriginal = crearCliente("55555555C");
       
      let res = await requester.post(`${URL}/usuarios`).send(clienteOriginal);
      const userId = res.body._id;
      
      res = await requester.get(`${URL}/usuarios/${userId}`);

      assert.equal(res.status, 200, "Debe devolver el usuario por ID");
      assert.equal(res.body.dni, clienteOriginal.dni);
      assert.equal(res.body._id, userId);
      
      res = await requester.get(`${URL}/usuarios/999999`);
      assert.equal(res.status, 404, "Debe devolver 404 para ID no existente");
      
      requester.close();
    });

    // 19. Test GET /api/usuarios/:email
    it(`GET ${URL}/usuarios/:email devuelve un usuario por email`, async () => {
      let requester = chai.request.execute(app).keepOpen();
      const adminOriginal = crearAdmin("44444444A");
      const emailBuscado = "admin_by_email@test.com";
      adminOriginal.email = emailBuscado;
    
      await requester.post(`${URL}/usuarios`).send(adminOriginal);
      
      let res = await requester.get(`${URL}/usuarios/${emailBuscado}`);
      
      res = await requester.get(`${URL}/usuarios/no-existe@test.com`);
      assert.isTrue(res.status === 404 || res.status === 500, "Debe fallar (404/500) para email no encontrado");

      requester.close();
    });

  });

  
  describe("carro y facturas", function () {
    let clienteId;
    let libroId;
    const itemA = { libro: 0, cantidad: 1 };
    const itemB = { libro: 0, cantidad: 5 };
    const CLIENTE_TEST = crearCliente("33333333C");
    CLIENTE_TEST.email = "carro@test.com";

    beforeEach(async function () {
      let requester = chai.request.execute(app).keepOpen();
      
      await requester.put(`${URL}/clientes`).send([]);
      let res = await requester.post(`${URL}/clientes`).send(CLIENTE_TEST);
      clienteId = res.body._id;
      
      await requester.put(`${URL}/libros`).send([]);
      const libro = crearLibro("978-CARRO");
      libro.precio = 10.00; 
      res = await requester.post(`${URL}/libros`).send(libro);
      libroId = res.body._id;
      itemA.libro = libroId;
      itemB.libro = libroId;

      requester.close();
    });

    // 20. Test POST /api/clientes/:id/carro/items
    it(`POST ${URL}/clientes/:id/carro/items agrega un ítem al carro`, async () => {
      let requester = chai.request.execute(app).keepOpen();
      
      let res = await requester.post(`${URL}/clientes/${clienteId}/carro/items`).send(itemA);

      assert.equal(res.status, 200, "Debe agregar el ítem correctamente");
      assert.equal(res.body.cantidad, itemA.cantidad);
      assert.isDefined(res.body.libro);
      
      res = await requester.get(`${URL}/clientes/${clienteId}`);
      assert.equal(res.body.carro.items.length, 1);
      assert.closeTo(res.body.carro.total, 12.10, 0.01, "Total debe ser 10.00 + 21% IVA");

      requester.close();
    });

    // 21. Test PUT /api/clientes/:id/carro/items/:index
    it(`PUT ${URL}/clientes/:id/carro/items/:index actualiza la cantidad o elimina`, async () => {
      let requester = chai.request.execute(app).keepOpen();
        
      await requester.post(`${URL}/clientes/${clienteId}/carro/items`).send(itemA);
          
      let res = await requester.put(`${URL}/clientes/${clienteId}/carro/items/0`).send({ cantidad: 5 });
      assert.equal(res.status, 200, "Debe actualizar la cantidad correctamente");

      res = await requester.get(`${URL}/clientes/${clienteId}`);
      assert.equal(res.body.carro.items[0].cantidad, 5, "La cantidad debe ser 5");
      assert.closeTo(res.body.carro.total, 60.50, 0.01, "Total debe ser 5 * 10.00 * 1.21");
      
      res = await requester.put(`${URL}/clientes/${clienteId}/carro/items/0`).send({ cantidad: 0 });
      assert.equal(res.status, 200, "Debe eliminar el ítem correctamente al poner cantidad 0");
      
      res = await requester.get(`${URL}/clientes/${clienteId}`);
      assert.equal(res.body.carro.items.length, 0, "El carro del cliente debe estar vacío después de facturar");

      requester.close();
    });

    // 22. Test POST /api/facturas
    it(`POST ${URL}/facturas crea una factura y vacía el carro`, async () => {
      let requester = chai.request.execute(app).keepOpen();
      
      await requester.post(`${URL}/clientes/${clienteId}/carro/items`).send(itemA); 
      
      const facturaData = {
        cliente: clienteId,
        razonSocial: "Test Factura SL",
        direccion: "C/ Factura 1",
        email: CLIENTE_TEST.email,
        dni: CLIENTE_TEST.dni
      };
        
      let res = await requester.post(`${URL}/facturas`).send(facturaData);

      assert.equal(res.status, 200, "La facturación debe ser exitosa");
      assert.isDefined(res.body.numero, "Debe tener un número de factura");
      assert.equal(res.body.cliente._id, clienteId, "La factura debe estar asociada al cliente");
      assert.equal(res.body.items.length, 1, "La factura debe tener 1 ítem");
      assert.closeTo(res.body.total, 12.10, 0.01);
   
      res = await requester.get(`${URL}/clientes/${clienteId}`);
      assert.equal(res.body.carro.items.length, 0, "El carro del cliente debe estar vacío después de facturar");
      assert.equal(res.body.factura.length, 1, "El cliente debe tener 1 factura registrada");

      requester.close();
    });
  });
});