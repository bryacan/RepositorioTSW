
import { Presenter } from "../../commons/presenter.mjs";

export class InvitadoCatalogoLibroPresenter extends Presenter {
  constructor(model, view, parentSelector) {
    super(model, view, parentSelector);
  }

  async refresh() {

    const html = await this.getHTML();
    this.parentElement.insertAdjacentHTML('beforeend', html);

    const card = this.parentElement.lastElementChild;

    // 1) Título
    card.querySelector('.titulo').textContent = this.model.titulo;

    // 2) Autores (acepta array o string con ; o ,)
    const autoresNode = card.querySelector('.autores');
    const autoresRaw = Array.isArray(this.model.autores)
      ? this.model.autores
      : String(this.model.autores ?? '')
          .split(/;|,/)
          .map(s => s.trim())
          .filter(Boolean);
    autoresNode.innerHTML = autoresRaw.join('<br>');

    // 3) Precio (formato ES con €)
    const nf = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
    card.querySelector('.precio').textContent = nf.format(Number(this.model.precio ?? 0));

    // 4) ISBN
    card.querySelector('.isbn').textContent = this.model.isbn;

    // 5) Enlace Ver
    const ver = card.querySelector('#verLink');
    ver.id = `verLibro_${this.model._id}`;
    ver.href = `invitado-ver-libro.html?id=${this.model._id}`;

    this.attachAnchors();
  }
}