import * as chaiModule from "chai";
import chaiHttp from "chai-http";
const chai = chaiModule.use(chaiHttp);
const assert = chai.assert;

const URL = '/api';

import { app } from "../app.mjs";

// Export crear libro
import { crearLibro } from "../public/libreria/js/model/seeder.mjs";

const ISBNS = ['978-3-16-148410-0', '978-3-16-148410-1', '978-3-16-148410-2', '978-3-16-148410-3', '978-3-16-148410-4'];

describe("REST libreria", function () {
  describe("libros", function () {
    it(`PUT ${URL}/libros`, async () => {
      let requester = chai.request.execute(app).keepOpen();
      let request = requester.get(`/api/libros`);
      let response = await request.send();
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      let libros = response.body;
      assert.equal(0, libros.length);
      let libros_esperados = ISBNS.map(isbn => crearLibro(isbn));
      libros_esperados.forEach((l, i) => l._id = i + 1);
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
        assert.equal(esperado._id, actual._id, "El _id no coincide");
      });
      requester.close();

    });

    beforeEach(async function () {
      let requester = chai.request.execute(app).keepOpen();
      let request = requester.put(`/api/libros`);
      let response = await request.send([]);
      assert.equal(response.status, 200);
      assert.isTrue(response.ok);
      requester.close();
    });
    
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
});      
