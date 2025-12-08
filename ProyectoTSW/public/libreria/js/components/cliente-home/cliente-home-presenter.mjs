import { libreriaSession } from "../../commons/libreria-session.mjs";
import { Presenter } from "../../commons/presenter.mjs";
import { router } from "../../commons/router.mjs";
import { MensajesPresenter } from "../mensajes/mensajes-presenter.mjs";
import { ClienteCatalogoLibroPresenter } from "../cliente-catalogo-libro/cliente-catalogo-libro-presenter.mjs";
export class ClienteHomePresenter extends Presenter {
constructor(model, view) {
super(model, view);
this.mensajesPresenter = new MensajesPresenter(model, 'mensajes', '#mensajesContainer');
}
get catalogo() { return document.querySelector('catalogo'); }
get salirLink() { return document.querySelector('#salirLink'); }
async salirClick(event) {
event.preventDefault();
await this.mensajesPresenter.mensaje('Ha salido con éxito');
libreriaSession.salir();
router.navigate('./index.html');
}
async refresh() {
await super.refresh();
await this.mensajesPresenter.refresh();
let libros = await this.model.getLibros();
this.salirLink.onclick = event => this.salirClick(event);

await Promise.all(
    libros.map(async (l) => {
    return await new ClienteCatalogoLibroPresenter(
        l,
        "cliente-catalogo-libro",
        "#catalogo"
    ).refresh();
    })
);
}
}