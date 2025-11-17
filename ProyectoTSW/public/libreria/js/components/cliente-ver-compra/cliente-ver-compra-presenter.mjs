// /components/cliente/cliente-ver-compra-presenter.mjs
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
    // El listado de compras guarda el id con setCompraSeleccionadaId(...)
    // Cubrimos posibles nombres del getter si variase.
    if (typeof libreriaSession.getCompraSeleccionadaId === "function")
      return libreriaSession.getCompraSeleccionadaId();
    if (typeof libreriaSession.getFacturaSeleccionadaId === "function")
      return libreriaSession.getFacturaSeleccionadaId();
    if (typeof libreriaSession.getSeleccionFacturaId === "function")
      return libreriaSession.getSeleccionFacturaId();
    return null;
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

  // --- Formateo numérico ES ---
  fmt(n) {
    const num = Number(n ?? 0);
    return num.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  putText(node, value, fallback = "—") {
    if (node) node.textContent = (value ?? value === 0) ? String(value) : fallback;
  }

  async refresh() {
    await super.refresh();

    // Cargamos lo persistido (libros, usuarios y facturas embebidas en clientes)
    this.model.load();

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

    // 👤 Cliente actual y su factura
    const cliente = this.model.getClientePorId(this.usuarioId);
    if (!cliente) {
      this.mensajesPresenter.error("Cliente no encontrado en la sesión.");
      await this.mensajesPresenter.refresh();
      router.navigate("/libreria/index.html");
      return;
    }

    const facturas = Array.isArray(cliente.factura) ? cliente.factura : [];
    const factura = facturas.find(f => String(f._id ?? f.id) === String(idFacturaSel));

    if (!factura) {
      this.mensajesPresenter.error("No se encontró la factura seleccionada.");
      await this.mensajesPresenter.refresh();
      router.navigate("/libreria/cliente-compras.html");
      return;
    }

    // 🧮 Aseguramos totales por si viniera sin calcular (tras load)
    if (typeof factura.calcular === "function") {
      try { factura.calcular(); } catch {}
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
      const titulo   = it?.libro?.titulo ?? "—";
      const unidad   = Number(it?.libro?.precio ?? 0);
      const total    = Number(it.total ?? (cantidad * unidad));

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="item-cantidad">${cantidad}</td>
        <td class="item-detalle">${titulo}</td>
        <td class="item-unidad">${this.fmt(unidad)}</td>
        <td class="item-total">${this.fmt(total)}</td>
      `;
      this.tbodyItems.appendChild(tr);
    }

    // 💶 Totales
    this.putText(this.ivaCell,   this.fmt(factura.iva ?? 0), "0,00");
    this.putText(this.totalCell, this.fmt(factura.total ?? 0), "0,00");

    // Mensajes OK opcional (silencioso para no ensuciar la UI)
    // this.mensajesPresenter.mensaje("Compra cargada.");
    // await this.mensajesPresenter.refresh();
  }
}