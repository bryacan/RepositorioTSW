import * as chaiModule from "chai";
import chaiHttp from "chai-http";
const chai = chaiModule.use(chaiHttp);
const assert = chai.assert;

const URL = '/api';

import { app } from "../app.mjs";

// Export crear libro
import { crearLibro } from "../public/libreria/js/model/seeder.mjs";
import { crearCliente } from "../public/libreria/js/model/seeder.mjs";
import { crearAdmin } from "../public/libreria/js/model/seeder.mjs";

const ISBNS = ['978-3-16-148410-0', '978-3-16-148410-1', '978-3-16-148410-2', '978-3-16-148410-3', '978-3-16-148410-4'];
const C_DNIS = ['00000000C', '00000001C', '00000002C', '00000003C', '00000004C'];
const A_DNIS = ['00000000A', '00000001A', '00000002A', '00000003A', '00000004A'];


describe("REST libreria", function () {

  // ===========================================================================
  // 📚 RECURSO: LIBROS
  // ===========================================================================
  describe("libros", function () {

    // -----------------------------------------------------------------------
    // [PUT] /api/libros
    // Descripción: Reemplaza toda la colección de libros por la enviada.
    // -----------------------------------------------------------------------
    it(`PUT ${URL}/libros`, async () => {
      let requester = chai.request.execute(app).keepOpen();
      let request = requester.get(`/api/libros`);
      let response = await request.send();
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      let libros = response.body;
      assert.equal(0, libros.length);
      
      let libros_esperados = ISBNS.map(isbn => crearLibro(isbn));
      request = requester.put(`/api/libros`);
      
      response = await request.send(libros_esperados);
      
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
        // Usamos assert.isDefined en lugar de assert.equal para el ID
        assert.isDefined(actual._id, "El _id no está definido"); 
      });
      requester.close();
    });

    // HOOK: Limpieza antes de cada test de libros
    beforeEach(async function () {
      let requester = chai.request.execute(app).keepOpen();
      let request = requester.put(`/api/libros`);
      let response = await request.send([]);
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      requester.close();
    });
    
    // -----------------------------------------------------------------------
    // [GET] /api/libros
    // Descripción: Obtiene la lista completa de libros.
    // -----------------------------------------------------------------------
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

    // -----------------------------------------------------------------------
    // [GET] /api/libros/:id
    // Descripción: Obtiene un libro específico por su ID.
    // -----------------------------------------------------------------------
    it(`GET ${URL}/libros/:id`, async () => {
      // comentar seed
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

    // -----------------------------------------------------------------------
    // [POST] /api/libros
    // Descripción: Crea un nuevo libro.
    // -----------------------------------------------------------------------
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

    // -----------------------------------------------------------------------
    // [DELETE] /api/libros/:id
    // Descripción: Elimina un libro por ID.
    // -----------------------------------------------------------------------
    it(`DELETE ${URL}/libros/:id elimina un libro`, async () => {
      let requester = chai.request.execute(app).keepOpen();

      let lib = crearLibro("978-DEL");
      let r = await requester.put(`/api/libros`).send([lib]);
      let id = r.body[0]._id;

      r = await requester.delete(`/api/libros/${id}`).send();
      assert.equal(r.status, 200);

      // debe desaparecer
      r = await requester.get(`/api/libros/${id}`).send();
      assert.equal(r.status, 404);

      requester.close();
    });

    // -----------------------------------------------------------------------
    // [GET] /api/libros?isbn=
    // Descripción: Filtra libros por ISBN (query param).
    // -----------------------------------------------------------------------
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
    
    // -----------------------------------------------------------------------
    // [GET] /api/libros?titulo=
    // Descripción: Filtra libros por Título (query param).
    // -----------------------------------------------------------------------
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

    // -----------------------------------------------------------------------
    // [PUT] /api/libros/:id
    // Descripción: Actualiza un libro existente por ID.
    // -----------------------------------------------------------------------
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

  // ===========================================================================
  // 🛒 RECURSO: CLIENTES
  // ===========================================================================
  describe("clientes", function () {
    // NUEVO BLOQUE beforeEach: Limpia los clientes usando el endpoint REST
    beforeEach(async function () {
        let requester = chai.request.execute(app).keepOpen();
        let request = requester.put(`${URL}/clientes`);
        let response = await request.send([]); // Envía un array vacío para resetear
        assert.equal(response.status, 200, "Falló la limpieza de clientes (PUT /api/clientes)");
        requester.close();
    });

    // -----------------------------------------------------------------------
    // [GET] /api/clientes
    // Descripción: Obtiene la lista completa de clientes.
    // -----------------------------------------------------------------------
    it(`GET ${URL}/clientes`, async () => {
      let requester = chai.request.execute(app).keepOpen();
      // Verificar estado inicial vacío  
      let request = requester.get(`${URL}/clientes`);
      let response = await request.send();
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      let clientes = response.body;
      assert.equal(0, clientes.length);

      // Agregar clientes de prueba
      let clientes_esperados = C_DNIS.map(dni => crearCliente(dni));
      request = requester.put(`${URL}/clientes`);
      await request.send(clientes_esperados);

      // Obtener clientes
      request = requester.get(`${URL}/clientes`);
      response = await request.send();
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      clientes = response.body;

      // Verificar datos
      // console.log("Clientes esperados", clientes_esperados.length, "Clientes", clientes.length);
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

    // -----------------------------------------------------------------------
    // [POST] /api/clientes
    // Descripción: Crea (registra) un nuevo cliente.
    // -----------------------------------------------------------------------
    it(`POST ${URL}/clientes`, async () => {
      let requester = chai.request.execute(app).keepOpen();

      // Verificar estado inicial
      let request = requester.get(`${URL}/clientes`);
      let response = await request.send();
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      let clientes = response.body;
      assert.equal(0, clientes.length);

      // Agregar clientes iniciales
      let clientes_esperados = C_DNIS.map(dni => crearCliente(dni));
      request = requester.put(`${URL}/clientes`);
      await request.send(clientes_esperados);

      // Agregar nuevo cliente
      let nuevo_cliente = crearCliente('00000005C');
      request = requester.post(`${URL}/clientes`);
      response = await request.send(nuevo_cliente);

      // Verificar respuesta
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
    
    // -----------------------------------------------------------------------
    // [GET] /api/clientes/:id
    // Descripción: Obtiene un cliente por ID.
    // -----------------------------------------------------------------------
    it(`GET ${URL}/clientes/:id`, async () => {
      let requester = chai.request.execute(app).keepOpen();

      // Verificar estado inicial
      let request = requester.get(`${URL}/clientes`);
      let response = await request.send();
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      let clientes = response.body;
      assert.equal(0, clientes.length);

      // Agregar clientes
      let clientes_esperados = C_DNIS.map(dni => crearCliente(dni));
      request = requester.put(`${URL}/clientes`);
      response = await request.send(clientes_esperados);
      assert.equal(response.status, 200);
      clientes = response.body;

      // Verificar cada cliente por id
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
    
    // -----------------------------------------------------------------------
    // [GET] /api/clientes?email=
    // Descripción: Filtra cliente por email.
    // -----------------------------------------------------------------------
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
  });

  // ===========================================================================
  // 👑 RECURSO: ADMINISTRADORES
  // ===========================================================================
  describe("administradores", function () {
    // NUEVO BLOQUE beforeEach: Limpia los administradores usando el endpoint REST
    beforeEach(async function () {
        let requester = chai.request.execute(app).keepOpen();
        let request = requester.put(`${URL}/admins`);
        let response = await request.send([]); // Envía un array vacío para resetear
        assert.equal(response.status, 200, "Falló la limpieza de administradores (PUT /api/admins)");
        requester.close();
    });    
    
    // -----------------------------------------------------------------------
    // [GET] /api/admins
    // Descripción: Obtiene todos los administradores.
    // -----------------------------------------------------------------------
    it(`GET ${URL}/admins`, async () => {
      let requester = chai.request.execute(app).keepOpen();

      // Verificar estado inicial vacío  
      let request = requester.get(`${URL}/admins`);
      let response = await request.send();
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      let admins = response.body;
      assert.equal(0, admins.length);

      // Agregar admins de prueba
      let admins_esperados = A_DNIS.map(dni => crearAdmin(dni));
      request = requester.put(`${URL}/admins`);
      await request.send(admins_esperados);

      // Obtener admins
      request = requester.get(`${URL}/admins`);
      response = await request.send();
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      admins = response.body;

      // Verificar datos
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

  // ===========================================================================
  // 👤 RECURSO: USUARIOS (Registro y Autenticación)
  // ===========================================================================
  describe("usuarios (registro + autenticar)", function () {
    // Limpia usuarios (clientes y admins) antes de cada test
    beforeEach(async function () {
      // Limpiamos clientes y admins usando los PUT existentes
      let requester = chai.request.execute(app).keepOpen();
      await requester.put(`${URL}/clientes`).send([]);
      await requester.put(`${URL}/admins`).send([]);
      requester.close();
    });

    // -----------------------------------------------------------------------
    // [POST] /api/usuarios
    // Descripción: Registra un nuevo usuario (puede ser Cliente o Admin).
    // -----------------------------------------------------------------------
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

    // -----------------------------------------------------------------------
    // [POST] /api/usuarios/autenticar
    // Descripción: Verifica credenciales y autentica al usuario.
    // -----------------------------------------------------------------------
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

      // registrar
      let res = await requester.post(`${URL}/usuarios`).send(cliente);
      assert.equal(res.status, 200);

      // autenticar OK
      res = await requester.post(`${URL}/usuarios/autenticar`).send({ email: cliente.email, password: cliente.password, rol: "CLIENTE" });
      assert.equal(res.status, 200);
      assert.equal(res.body.email, cliente.email);

      // autenticar mal pass
      res = await requester.post(`${URL}/usuarios/autenticar`).send({ email: cliente.email, password: "wrong", rol: "CLIENTE" });
      assert.equal(res.status, 401);

      // autenticar usuario no existente
      res = await requester.post(`${URL}/usuarios/autenticar`).send({ email: "noexiste@test.com", password: "x", rol: "CLIENTE" });
      assert.equal(res.status, 401);

      requester.close();
    });
  });

});