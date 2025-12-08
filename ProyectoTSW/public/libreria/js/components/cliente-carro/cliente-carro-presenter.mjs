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

  // 1. ELIMINAMOS EL GETTER this.cliente PORQUE ES ASÍNCRONO
  // Usaremos una variable local en refresh()

  // renderizar contenido del carro (ahora recibe el carro como parámetro)
  renderCarro(carro) {
    // limpiar tabla
    this.carroBody.innerHTML = '';

    if (!carro || !carro.items || carro.items.length === 0) {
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

  asignarEventosCantidad() {
    const inputs = document.querySelectorAll('.cantidadInput');
    inputs.forEach(input => {
      input.addEventListener('change', async (event) => {
        const index = Number(event.target.dataset.index);
        const nuevaCantidad = Number(event.target.value);
        const idCliente = libreriaSession.getUsuarioId();

        try {
          // 2. CORRECCIÓN: Llamamos al método del MODELO (Proxy), no del objeto cliente
          // El modelo se encarga de llamar a la API correcta
          await this.model.setClienteCarroItemCantidad(idCliente, index, nuevaCantidad);

          // 3. CORRECCIÓN: No llamamos a this.model.save() porque el Proxy ya guarda en servidor
          
          this.mensajesPresenter.mensaje("Carro actualizado.");
          
          // Recargamos la vista para ver los cambios calculados por el servidor
          this.refresh(); 

        } catch (err) {
          console.error('Error actualizando cantidad:', err);
          this.mensajesPresenter.error(err.message || "No se pudo actualizar el carro.");
          await this.mensajesPresenter.refresh();
        }
      });
    });
  }

  comprarClick(event) {
    event.preventDefault();
    try {
      this.mensajesPresenter.refresh();
      router.navigate('/libreria/cliente-comprar-carro.html');
    } catch (error) {
        console.error(error);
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

      // 4. CORRECCIÓN: Obtenemos el cliente de forma asíncrona
      const id = libreriaSession.getUsuarioId();
      const cliente = await this.model.getClientePorId(id);

      if (!cliente) {
          throw new Error("No se pudieron cargar los datos del cliente");
      }

      // Pasamos el carro explícitamente a render
      this.renderCarro(cliente.carro);
      
      this.compraButton.onclick = e => this.comprarClick(e);

    } catch (err) {
      console.error(err);
      this.mensajesPresenter.error(err.message);
      await this.mensajesPresenter.refresh();
    }    
  }
}