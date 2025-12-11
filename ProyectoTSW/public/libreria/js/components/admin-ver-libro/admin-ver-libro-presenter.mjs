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

  async getLibro() {
    if (!this.id) return null;
    return await this.model.getLibroPorId(this.id);
  }

  set libro(libro) {    
    if (!libro) return;
    this.isbn = libro.isbn;
    this.titulo = libro.titulo;
    this.autores = libro.autores;
    this.resumen = libro.resumen;
    this.stock = libro.stock;
    this.precio = libro.precio;
  }

  get isbnParagraph() { return document.querySelector('#isbnParagraph'); }
  set isbn(isbn) { if(this.isbnParagraph) this.isbnParagraph.textContent = isbn; }

  get tituloParagraph() { return document.querySelector('#tituloParagraph'); }
  set titulo(titulo) { if(this.tituloParagraph) this.tituloParagraph.textContent = titulo; }

  get autoresParagraph() { return document.querySelector('#autoresParagraph'); }
  set autores(autores) { if(this.autoresParagraph) this.autoresParagraph.textContent = autores; }

  get resumenParagraph() { return document.querySelector('#resumenParagraph'); }
  set resumen(resumen) { if(this.resumenParagraph) this.resumenParagraph.textContent = resumen; }

  get precioParagraph() { return document.querySelector('#precioParagraph'); }
  set precio(precio) { if(this.precioParagraph) this.precioParagraph.textContent = precio; }

  get stockParagraph() { return document.querySelector('#stockParagraph'); }
  set stock(stock) { if(this.stockParagraph) this.stockParagraph.textContent = stock; }

  get borrarLink()   { return document.querySelector('#borrarLink'); }
  get modificarLink(){ return document.querySelector('#modificarLink'); }

  async borrarClick(event) {
    event.preventDefault();
    try {
      const id = this.id;           
      await this.model.removeLibro(id);
      
      await this.mensajesPresenter.mensaje('Libro borrado correctamente');            
      
      router.navigate('/libreria/admin-home.html');  
      return;                                
    } catch (e) {
      console.error(e);
      await this.mensajesPresenter.error('Error al borrar: ' + e.message);
    }
  }

  async refresh() {
    await super.refresh();
    await this.mensajesPresenter.refresh();

    if (!this.id) return;

    let libro = await this.getLibro();
    
    if (libro) {
        this.libro = libro;
        const tituloHeader = document.querySelector('#verLibroTitulo');
        if (tituloHeader) tituloHeader.textContent = `Titulo: ${libro.titulo}`;
        
        // Listeners
        if (this.borrarLink) this.borrarLink.onclick = (e) => this.borrarClick(e);
        if (this.modificarLink) {
            this.modificarLink.onclick = (e) => {
                e.preventDefault();
                router.navigate(`/libreria/admin-modificar-libro.html?id=${this.id}`);
            };
        }
    } else {
        this.mensajesPresenter.error(`Libro ${this.id} no encontrado.`);
    }
  }
}