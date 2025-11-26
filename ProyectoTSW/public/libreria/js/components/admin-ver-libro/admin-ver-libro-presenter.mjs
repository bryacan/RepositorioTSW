import { Presenter } from "../../commons/presenter.mjs";
import { router } from "../../commons/router.mjs"; 
import { MensajesPresenter } from "../mensajes/mensajes-presenter.mjs";

export class AdminVerLibroPresenter extends Presenter {

  constructor(model, view) {
    super(model, view);
    this.mensajesPresenter = new MensajesPresenter(model, 'mensajes', '#mensajes');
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

  get borrarLink()   { return document.querySelector('#borrarLink'); }
  get modificarLink(){ return document.querySelector('#modificarLink'); }

async borrarClick(event) {
  event.preventDefault();
  try {
    const id = Number(this.id);           
    this.model.removeLibro(id);
    await this.mensajesPresenter.mensaje('Libro borrado correctamente');            
    router.navigate('/libreria/admin-home.html');  
    this.model.save(); 
    return;                                
  } catch (e) {
    console.error(e);
    await this.mensajesPresenter.refresh();
    if (mc) mc.innerHTML = `<div class="error">${e.message}</div>`;
  }
}

  async refresh() {
    await super.refresh();
    await this.mensajesPresenter.refresh();

    console.log(this.id);
    let libro = await this.getLibro();
    if (libro) this.libro = libro;
    else console.error(`Libro ${this.id} not found!`);

    document.querySelector('#verLibroTitulo').textContent=`Titulo: ${libro.titulo}`

    //Para el boton borrar.
    this.borrarLink.addEventListener('click', (e) => this.borrarClick(e));

    //Para el boton de modificar.
    this.modificarLink.addEventListener('click', (e) => {
    e.preventDefault();
    router.navigate(`/libreria/admin-modificar-libro.html?id=${this.id}`);
    });
  }
}