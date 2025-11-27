import { libreriaSession } from "../../commons/libreria-session.mjs";
import { Presenter } from "../../commons/presenter.mjs";
import { router } from "../../commons/router.mjs";
import { AdminCatalogoLibroPresenter } from "../admin-catalogo-libro/admin-catalogo-libro-presenter.mjs";
import { MensajesPresenter } from "../mensajes/mensajes-presenter.mjs";

export class AdminHomePresenter extends Presenter {
    constructor(model, view) {
    super(model, view);
    this.mensajesPresenter = new MensajesPresenter(model, 'mensajes', '#mensajes');
    }
    get catalogo() { return document.querySelector('catalogo'); }
    get salirLink() { return document.querySelector('#salirLink'); }
    get agregarLibroLink() { return document.querySelector('#agregarLibroLink'); }

    async salirClick(event) {
    event.preventDefault();
    libreriaSession.salir();
    this.mensajesPresenter.mensaje('Ha salido con éxito');
    router.navigate('./index.html');
    }
    async agregarClick(event) { 
    event.preventDefault();
    router.navigate('./admin-agregar-libro.html');
    }
    async refresh() {
        await super.refresh();
        await this.mensajesPresenter.refresh();
        let libros = await this.model.getLibros();
        this.salirLink.onclick = event => this.salirClick(event);
        this.agregarLibroLink.onclick = event => this.agregarClick(event);
        await Promise.all(
            libros.map(async (l) => {
            return await new AdminCatalogoLibroPresenter(
                l,
                "admin-catalogo-libro",
                "#catalogo"
            ).refresh();
            })
        );
    }
}