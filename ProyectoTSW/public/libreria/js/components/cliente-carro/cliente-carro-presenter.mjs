import { Presenter } from "../../commons/presenter.mjs";
import { MensajesPresenter } from "../mensajes/mensajes-presenter.mjs";
import { libreriaSession } from "../../commons/libreria-session.mjs";
import { router } from "../../commons/router.mjs";

export class ClienteCarroPresenter extends Presenter {
  constructor(model, view, parentSelector) {
    super(model, view, parentSelector);
    this.mensajesPresenter = new MensajesPresenter(model, 'mensajes', '#mensajesContainer');
  }

  // obtener elementos del DOM
  get carroBody() { return document.querySelector('#carroBody'); }
  get carroIva() { return document.querySelector('#carroIva'); }
  get carroTotal() { return document.querySelector('#carroTotal'); }
  get compraButton() { return document.querySelector('#comprarLink'); }

  // cliente actual
  get cliente() {
    const id = libreriaSession.getUsuarioId();
    return this.model.getClientePorId(id);
  }

  // renderizar contenido del carro
  async renderCarro() {
    const carro = this.cliente.carro;

    // limpiar tabla
    this.carroBody.innerHTML = '';

    if (!carro.items || carro.items.length === 0) {
      this.carroBody.innerHTML = `<tr><td colspan="4">El carro está vacío 🛒</td></tr>`;
      this.carroIva.textContent = "0,00 ";
      this.carroTotal.textContent = "0,00 ";
      return;
    }

    carro.items.forEach((item, index) => {
      const precio = Number(item.libro.precio) || 0;
      const total = Number(item.total) || 0;

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <input 
            type="number" 
            min="0" 
            value="${item.cantidad}" 
            data-index="${index}" 
            class="cantidadInput"
          >
        </td>
        <td>${item.libro.titulo}</td>
        <td>${libreriaSession.formatearMoneda(precio)}</td>
        <td>${libreriaSession.formatearMoneda(total)}</td>
      `;
      this.carroBody.appendChild(tr);
    });

    // mostrar totales
    this.carroIva.textContent = libreriaSession.formatearMoneda(carro.iva);
    this.carroTotal.textContent = libreriaSession.formatearMoneda(carro.total);

    // Activar eventos
    this.asignarEventosCantidad();    
  }

  async asignarEventosCantidad() {
    const inputs = document.querySelectorAll('.cantidadInput');
    inputs.forEach(input => {
      input.addEventListener('change', async (event) => {
        const index = Number(event.target.dataset.index);
        const nuevaCantidad = Number(event.target.value);

        try {
          if (nuevaCantidad <= 0) {
            // 🗑 Si llega a 0, eliminar el ítem
            this.cliente.borrarCarroItem(index);
          } else {
            // 🔄 Actualizar cantidad
            this.cliente.setCarroItemCantidad(index, nuevaCantidad);
          }

          // 💾 Guardar y refrescar
          await this.model.save();
          this.mensajesPresenter.mensaje("Carro actualizado.");
          await this.mensajesPresenter.refresh();
          this.renderCarro();

        } catch (err) {
          console.error('Error actualizando cantidad:', err);
          this.mensajesPresenter.error(err.message || "No se pudo actualizar el carro.");
          await this.mensajesPresenter.refresh();
        }
      });
    });
  }

  // botón de compra (aún sin lógica de facturar)
  comprarClick(event) {
    event.preventDefault();
    try {
      // Navegar a la página de pago
      this.mensajesPresenter.refresh();
      router.navigate('/libreria/cliente-comprar-carro.html');
    } catch (error) {
    }
  }
  async refresh() {
    await super.refresh();
    await this.mensajesPresenter.refresh();

    try {
      if (libreriaSession.esInvitado()) {
        this.mensajesPresenter.error("Debe iniciar sesión.");
        router.navigate('./home.html');
        return;
      }

      this.renderCarro();
      this.compraButton.onclick = e => this.comprarClick(e);
    } catch (err) {
      this.mensajesPresenter.error(err.message);
      await this.mensajesPresenter.refresh();
    }    
  }
}