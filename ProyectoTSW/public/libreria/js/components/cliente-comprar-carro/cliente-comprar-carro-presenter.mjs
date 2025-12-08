import { Presenter } from "../../commons/presenter.mjs";
import { libreriaSession } from "../../commons/libreria-session.mjs";
import { MensajesPresenter } from "../mensajes/mensajes-presenter.mjs";
import { router } from "../../commons/router.mjs";

export class ClienteComprarCarroPresenter extends Presenter {

  // 1. CORRECCIÓN: Inyectar model y view en el constructor
  constructor(model, view) {
    super(model, view);
    this.mensajesPresenter = new MensajesPresenter(model, 'mensajes', '#mensajesContainer');
  }

  async refresh() {
    await super.refresh();
    await this.mensajesPresenter.refresh();

    try {
      const clienteId = libreriaSession.getUsuarioId();
      // Usamos el Proxy para traer el cliente del servidor
      const cliente = await this.model.getClientePorId(clienteId);

      if (!cliente) {
        this.mensajesPresenter.error("Cliente no encontrado.");
        await this.mensajesPresenter.refresh();
        return;
      }

      // 2. CORRECCIÓN: Acceder directamente a la propiedad .carro (es un objeto JSON, no una clase)
      const carro = cliente.carro;
      if (!carro || !carro.items || carro.items.length === 0) {
        this.mensajesPresenter.error("El carro está vacío.");
        await this.mensajesPresenter.refresh();
        return;
      }

      // Rellenar formulario
      const fechaEl = document.getElementById("fechaCompra");
      const dniEl = document.getElementById("dniCliente");
      const dirEl = document.getElementById("direccionCliente");
      const emailEl = document.getElementById("emailCliente");

      if (fechaEl) fechaEl.value = new Date().toLocaleDateString();
      if (dniEl) dniEl.value = cliente.dni || "";
      if (dirEl) dirEl.value = cliente.direccion || "";
      if (emailEl) emailEl.value = cliente.email || "";

      const tbody = document.getElementById("detalleCompraItems");
      const ivaEl = document.getElementById("iva");
      const totalEl = document.getElementById("total");
      tbody.innerHTML = "";

      // 🔹 Mostrar items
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

      // 🔹 Totales
      ivaEl.textContent = libreriaSession.formatearMoneda(carro.iva);
      totalEl.textContent = libreriaSession.formatearMoneda(carro.total);

      // ✅ Eventos cantidades
      tbody.querySelectorAll(".cantidadInput").forEach(input => {
        input.addEventListener("change", async (e) => {
          const index = parseInt(e.target.dataset.index);
          const nuevaCantidad = parseInt(e.target.value) || 0;

          try {
            // 3. CORRECCIÓN: Llamar al Proxy, no al objeto cliente
            if (nuevaCantidad <= 0) {
               // Si tu proxy no tiene remove, usa set con 0 o implementa remove
               await this.model.setClienteCarroItemCantidad(clienteId, index, 0);
            } else {
               await this.model.setClienteCarroItemCantidad(clienteId, index, nuevaCantidad);
            }
            
            // Recargar para ver los nuevos cálculos del servidor
            this.refresh();

          } catch (err) {
            this.mensajesPresenter.error(err.message);
            await this.mensajesPresenter.refresh();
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
      console.error(error);
      this.mensajesPresenter.error(error.message);
      await this.mensajesPresenter.refresh();
    }

    this.attachAnchors();
  }

  async pagar(cliente) {
    const razonSocialInput = document.getElementById("razonSocial");
    const razonSocial = razonSocialInput ? razonSocialInput.value.trim() : "";
    
    if (!razonSocial) {
      this.mensajesPresenter.error("Debe ingresar una razón social para la factura.");
      await this.mensajesPresenter.refresh();
      return;
    }

    try {
      // 4. CORRECCIÓN: Llamada al proxy para facturar
      await this.model.facturarCompraCliente({
        cliente: cliente._id,
        razonSocial: razonSocial,
        fecha: new Date().toLocaleDateString(),
        direccion: cliente.direccion,
        email: cliente.email,
        dni: cliente.dni
      });

      this.mensajesPresenter.mensaje("✅ Compra realizada correctamente.");
      // Redirigir tras un breve instante o directamente
      router.navigate("/libreria/cliente-home.html");

    } catch (err) {
      console.error(err);
      this.mensajesPresenter.error("❌ " + err.message);
      await this.mensajesPresenter.refresh();
    }
  }
}