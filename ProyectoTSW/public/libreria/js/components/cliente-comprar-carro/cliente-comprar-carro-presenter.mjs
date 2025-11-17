import { Presenter } from "../../commons/presenter.mjs";
import { model } from "../../model/model.mjs";
import { libreriaSession } from "../../commons/libreria-session.mjs";
import { MensajesPresenter } from "../mensajes/mensajes-presenter.mjs";
import { router } from "../../commons/router.mjs";

export class ClienteComprarCarroPresenter extends Presenter {

  constructor() {
    super(model, "cliente-comprar-carro");
    this.mensajesPresenter = new MensajesPresenter(this.model, 'mensajes', '#mensajesContainer');
  }

  async refresh() {
    await super.refresh();
    await this.mensajesPresenter.refresh();

    try {
      const clienteId = libreriaSession.getUsuarioId();
      const cliente = this.model.getClientePorId(clienteId);

      if (!cliente) {
        this.mensajesPresenter.error("Cliente no encontrado.");
        await this.mensajesPresenter.refresh();
        return;
      }

      const carro = cliente.getCarro();
      if (!carro || carro.items.length === 0) {
        this.mensajesPresenter.error("El carro está vacío.");
        await this.mensajesPresenter.refresh();
        return;
      }

      document.getElementById("fechaCompra").value = new Date().toLocaleDateString();
      document.getElementById("dniCliente").value = cliente.dni || "";
      document.getElementById("direccionCliente").value = cliente.direccion || "";
      document.getElementById("emailCliente").value = cliente.email || "";

      const tbody = document.getElementById("detalleCompraItems");
      const ivaEl = document.getElementById("iva");
      const totalEl = document.getElementById("total");
      tbody.innerHTML = "";

      // 🔹 Mostrar cada ítem del carro
      carro.items.forEach((item, index) => {
        const tr = document.createElement("tr");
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
          <td style="text-align:left;">${item.libro.titulo}</td>
          <td>${libreriaSession.formatearMoneda(item.libro.precio)}</td>
          <td class="total-item">${libreriaSession.formatearMoneda(item.total)}</td>
        `;
        tbody.appendChild(tr);
      });

      // 🔹 Mostrar totales iniciales
      ivaEl.textContent = libreriaSession.formatearMoneda(carro.iva);
      totalEl.textContent = libreriaSession.formatearMoneda(carro.total);

      // ✅ Escuchar cambios en las cantidades
      tbody.querySelectorAll(".cantidadInput").forEach(input => {
        input.addEventListener("change", (e) => {
          const index = parseInt(e.target.dataset.index);
          const nuevaCantidad = parseInt(e.target.value) || 0;

          try {
            if (nuevaCantidad <= 0) {
              // 🗑 Eliminar el ítem si la cantidad es 0
              cliente.borrarCarroItem(index);
            } else {
              // 🔄 Actualizar cantidad
              cliente.setCarroItemCantidad(index, nuevaCantidad);
            }

            carro.calcular();
            this.model.save();

            // 🔁 Refrescar vista después de eliminar o actualizar
            this.refresh();

          } catch (err) {
            this.mensajesPresenter.error(err.message);
          }
        });
      });

      // ✅ Botón Pagar
      const pagarBtn = document.getElementById("pagarButton");
      if (pagarBtn) {
        pagarBtn.onclick = (e) => {
          e.preventDefault();
          this.pagar(cliente);
        };
      }

    } catch (error) {
      this.mensajesPresenter.error(error.message);
      await this.mensajesPresenter.refresh();
    }

    this.attachAnchors();
  }

  async pagar(cliente) {
    this.model.load();
    const razonSocial = document.getElementById("razonSocial").value.trim();
    if (!razonSocial) {
      this.mensajesPresenter.error("Debe ingresar una razón social para la factura.");
      await this.mensajesPresenter.refresh();
      return;
    }

    try {
      this.model.facturarCompraCliente({
        cliente: cliente._id,
        razonSocial: razonSocial,
        fecha: new Date().toLocaleDateString(),
        direccion: cliente.direccion,
        email: cliente.email,
        dni: cliente.dni
      });

      this.model.save();
      this.mensajesPresenter.mensaje("✅ Compra realizada correctamente.");
      router.navigate("/libreria/cliente-home.html");


    } catch (err) {
      this.mensajesPresenter.error("❌ " + err.message);
      await this.mensajesPresenter.refresh();
    }
  }
}