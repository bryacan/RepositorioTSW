import { Presenter } from "../../commons/presenter.mjs";
import { MensajesPresenter } from "../mensajes/mensajes-presenter.mjs";
import { router } from "../../commons/router.mjs";
import { libreriaSession } from "../../commons/libreria-session.mjs";

export class ClienteVerLibroPresenter extends Presenter {

  constructor(model, view) {
    super(model, view);
    this.mensajesPresenter = new MensajesPresenter(model, 'mensajes', '#mensajesContainer');
  }

  get catalogoElement() {
    return document.querySelector('#catalogo');
  }

  get searchParams() {
    return new URLSearchParams(document.location.search);
  }

  get id() {
    return this.searchParams.get('id');
  }

  getLibro() {
    return this.model.getLibroPorId(this.id);
  }

  set libro(libro) {
    this.isbn = libro.isbn;
    this.titulo = libro.titulo;
    this.autores = libro.autores;
    this.resumen = libro.resumen;
    this.stock = libro.stock;
    this.precio = libro.precio;
  }

  get isbnParagraph() {
    console.log(document);
    return document.querySelector('#isbnParagraph');
  }

  set isbn(isbn) {
    this.isbnParagraph.textContent = isbn;
  }
  get tituloParagraph() {
    return document.querySelector('#tituloParagraph');
  }

  set titulo(titulo) {
    this.tituloParagraph.textContent = titulo;
  }
  get autoresParagraph() {
    return document.querySelector('#autoresParagraph');
  }

  set autores(autores) {
    this.autoresParagraph.textContent = autores;
  }

  get resumenParagraph() {
    return document.querySelector('#resumenParagraph');
  }

  set resumen(resumen) {
    this.resumenParagraph.textContent = resumen;
  }
  get precioParagraph() {
    return document.querySelector('#precioParagraph');
  }

  set precio(precio) {
    this.precioParagraph.textContent = precio;
  }

  get stockParagraph() {
    return document.querySelector('#stockParagraph');
  }

  set stock(stock) {
    this.stockParagraph.textContent = stock;
  }

  get carroButton() {
    return document.querySelector('#carroInput');
  }

  async carroClick(event) {
    event.preventDefault();
    try {
      const clienteId = await libreriaSession.getUsuarioId(); // obtiene el ID del usuario logueado
      const libro = await this.getLibro(); // el libro actual mostrado
      if (!libro) throw new Error("Libro no encontrado");

      // CORRECCIÓN: Enviar la estructura correcta { libro: ID, cantidad: 1 }
      await this.model.addClienteCarroItem(clienteId, { libro: libro._id, cantidad: 1 });

      // guardar cambios en localStorage    
      this.mensajesPresenter.mensaje('Libro agregado al carro');
      router.navigate(`./cliente-carro.html`);
    } catch (err) {
      console.log(err);
      this.mensajesPresenter.error(err.message);
      await this.mensajesPresenter.refresh();
    }
  }

  async refresh() {
    await super.refresh();
    await this.mensajesPresenter.refresh();
    this.carroButton.onclick = event => this.carroClick(event);
    console.log(this.id);
    let libro = await this.getLibro();
    if (libro) this.libro = libro;
    else console.error(`Libro ${id} not found!`);

    document.querySelector('#verLibroTitulo').textContent = `Titulo: ${libro.titulo}`


  }

}