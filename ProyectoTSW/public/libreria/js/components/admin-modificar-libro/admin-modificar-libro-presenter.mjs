import { libreriaSession } from "../../commons/libreria-session.mjs";
import { Presenter } from "../../commons/presenter.mjs";
import { router } from "../../commons/router.mjs";
import { MensajesPresenter } from "../mensajes/mensajes-presenter.mjs";

export class AdminModificarLibroPresenter extends Presenter{
    constructor(model, view) {
        super(model, view);
        this.mensajesPresenter = new MensajesPresenter(model, 'mensajes', '#mensajes');
    }
    get searchParams() { 
        return new URLSearchParams(document.location.search); 
    }
    
    // CORRECCIÓN: Quitamos Number() porque Mongo usa IDs string
    get id() { 
        return this.searchParams.get('id'); 
    }   

    get form() { return document.querySelector("#modificarLibroForm"); }
    get mensajesContainer() { return document.querySelector("#mensajesContainer"); }

    get idInput() { return document.querySelector('#idInput'); }
    get isbnInput() { return document.querySelector('#isbnInput'); }
    get tituloInput() { return document.querySelector('#tituloInput'); }
    get autoresInput() { return document.querySelector('#autoresInput'); }
    get resumenInput() { return document.querySelector('#resumenArea'); }
    get stockInput() { return document.querySelector('#stockInput'); }
    get precioInput() { return document.querySelector('#precioInput'); }

    get modificarInput() { return document.querySelector('#modificarInput'); }

    async modificarLibro(e){
        e.preventDefault();
        try {
            const libroActualizado = {
                _id: this.idInput.value,
                isbn: this.isbnInput.value,
                titulo: this.tituloInput.value,
                autores: this.autoresInput.value,
                resumen: this.resumenInput.value,
                stock: parseInt(this.stockInput.value),
                precio: parseFloat(this.precioInput.value)
            }
            if (!libroActualizado._id || !libroActualizado.isbn || !libroActualizado.titulo) {
                throw new Error("Faltan datos en libroActualizado"); 
            }
            await this.model.updateLibro(libroActualizado);
            await this.mensajesPresenter.mensaje('Libro modificado correctamente');
            router.navigate('/libreria/admin-home.html');
        } catch (error) {
            console.error(error);
            await this.mensajesPresenter.refresh();
        }
    }

    async refresh() {
        await super.refresh();
        await this.mensajesPresenter.refresh();

        const libro = await this.model.getLibroPorId(this.id);
        if (!libro) {
            this.mensajesContainer.innerHTML = `<div class="error">Libro ${this.id} no encontrado.</div>`;
            return;
        }

        this.idInput.value = libro._id;
        this.isbnInput.value = libro.isbn ?? "";
        this.tituloInput.value = libro.titulo ?? "";
        this.autoresInput.value = libro.autores ?? "";
        this.resumenInput.value = libro.resumen ?? "";
        this.stockInput.value = libro.stock ?? 0;
        this.precioInput.value = libro.precio ?? 0;

        this.modificarInput.onclick = (event) => this.modificarLibro(event);
    }
}