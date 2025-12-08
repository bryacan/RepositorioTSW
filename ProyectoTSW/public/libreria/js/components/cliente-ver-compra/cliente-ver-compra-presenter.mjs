import { Presenter } from "../../commons/presenter.mjs";
import { libreriaSession } from "../../commons/libreria-session.mjs";
import { router } from "../../commons/router.mjs";
import { MensajesPresenter } from "../mensajes/mensajes-presenter.mjs";

export class ClienteVerCompraPresenter extends Presenter {
  constructor(model, view) {
    super(model, view);
    this.mensajesPresenter = new MensajesPresenter(this.model, "mensajes", "#mensajesContainer");
  }

  // --- Helpers de sesión/IDs ---
  get usuarioId() {
    return libreriaSession.getUsuarioId();
  }
  get facturaSeleccionadaId() {
    return libreriaSession.getCompraSeleccionadaId();
  }

  // --- Selectores del DOM ---
  get numeroSpan()     { return document.querySelector("#numeroCompra"); }
  get fechaSpan()      { return document.querySelector("#fechaCompra"); }
  get razonSpan()      { return document.querySelector("#razonSocial"); }
  get dniSpan()        { return document.querySelector("#dniCliente"); }
  get dirSpan()        { return document.querySelector("#direccionCliente"); }
  get emailSpan()      { return document.querySelector("#emailCliente"); }

  get tbodyItems()     { return document.querySelector("#detalleCompraItems"); }
  get ivaCell()        { return document.querySelector("#iva"); }
  get totalCell()      { return document.querySelector("#total"); }

  putText(node, value, fallback = "—") {
    if (node) node.textContent = (value ?? value === 0) ? String(value) : fallback;
  }

  async refresh() {
    await super.refresh();
    await this.mensajesPresenter.refresh();

    // 🔐 Rol
    if (!libreriaSession.esCliente()) {
      this.mensajesPresenter.error("Acceso no autorizado");
      await this.mensajesPresenter.refresh();
      router.navigate("/libreria/index.html");
      return;
    }

    // 🔎 ID de factura a mostrar
    const idFacturaSel = this.facturaSeleccionadaId;
    if (!idFacturaSel) {
      this.mensajesPresenter.error("No hay ninguna compra seleccionada.");
      await this.mensajesPresenter.refresh();
      router.navigate("/libreria/cliente-compras.html");
      return;
    }

    try {
        // 1. CORRECCIÓN: Await imprescindible aquí
        const cliente = await this.model.getClientePorId(this.usuarioId);
        
        if (!cliente) {
          throw new Error("Cliente no encontrado en la sesión.");
        }

        const facturas = Array.isArray(cliente.factura) ? cliente.factura : [];
        // Buscamos la factura comparando IDs como Strings para evitar problemas de tipos
        const factura = facturas.find(f => String(f._id ?? f.id) === String(idFacturaSel));

        if (!factura) {
          throw new Error("No se encontró la factura seleccionada.");
        }

        // 🧾 Cabecera de la compra
        this.putText(this.numeroSpan,   factura.numero);
        this.putText(this.fechaSpan,    factura.fecha);
        this.putText(this.razonSpan,    factura.razonSocial);
        this.putText(this.dniSpan,      factura.dni);
        this.putText(this.dirSpan,      factura.direccion);
        this.putText(this.emailSpan,    factura.email);

        // 📄 Detalle de items
        if (this.tbodyItems) this.tbodyItems.innerHTML = "";
        const items = Array.isArray(factura.items) ? factura.items : [];

        for (const it of items) {
          const cantidad = Number(it.cantidad ?? 0);
          const titulo   = it?.libro?.titulo ?? "—"; // Acceso seguro opcional
          const unidad   = Number(it?.libro?.precio ?? 0);
          const total    = Number(it.total ?? (cantidad * unidad));

          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td class="item-cantidad">${cantidad}</td>
            <td class="item-detalle">${titulo}</td>
            <td class="item-unidad">${libreriaSession.formatearMoneda(unidad)}</td>
            <td class="item-total">${libreriaSession.formatearMoneda(total)}</td>
          `;
          this.tbodyItems.appendChild(tr);
        }

        // 💶 Totales
        this.putText(this.ivaCell,   libreriaSession.formatearMoneda(factura.iva ?? 0));
        this.putText(this.totalCell, libreriaSession.formatearMoneda(factura.total ?? 0));

    } catch (err) {
        console.error(err);
        this.mensajesPresenter.error(err.message);
        await this.mensajesPresenter.refresh();
        // Opcional: volver atrás si falla
        // setTimeout(() => router.navigate("/libreria/cliente-compras.html"), 2000);
    }
  }
}