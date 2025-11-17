import { libreriaSession } from "../../commons/libreria-session.mjs";
import { Presenter } from "../../commons/presenter.mjs";
import { router } from "../../commons/router.mjs";
import { MensajesPresenter } from "../mensajes/mensajes-presenter.mjs";

export class AdminAgregarLibroPresenter extends Presenter{
constructor(model, view) {
    super(model, view);
    this.mensajesPresenter = new MensajesPresenter(model, 'mensajes', '#mensajes');
}

    get agregarInput() { return document.querySelector('#agregarInput'); }

    get idInput() { return document.querySelector('#idInput'); }
    get isbnInput() { return document.querySelector('#isbnInput'); }
    get tituloInput() { return document.querySelector('#tituloInput'); }
    get autoresInput() { return document.querySelector('#autoresInput'); }
    get resumenInput() { return document.querySelector('#resumenArea'); }
    get stockInput() { return document.querySelector('#stockInput'); }
    get precioInput() { return document.querySelector('#precioInput'); }

    async agregarLibro(event){
        event.preventDefault();
        const libro = {
            isbn: this.isbnInput.value,
            titulo: this.tituloInput.value,
            autores: this.autoresInput.value,
            resumen: this.resumenInput.value,
            stock: this.stockInput.value,
            precio: this.precioInput.value
        }
        try{
            this.model.addLibro(libro);
            this.model.save();
            await this.mensajesPresenter.mensaje('Libro agregado');
            router.navigate('/libreria/admin-home.html');
        }catch(err){
            this.mensajesPresenter.error(err.message);
            await this.mensajesPresenter.refresh();
        }

    }
    async refresh() {
        await super.refresh();
        await this.mensajesPresenter.refresh();
        this.agregarInput.onclick = (event) => this.agregarLibro(event);
    }

}