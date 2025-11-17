import { Presenter } from "../../commons/presenter.mjs";
import { libreriaSession } from "../../commons/libreria-session.mjs";
import { router } from "../../commons/router.mjs";
import { MensajesPresenter } from "../mensajes/mensajes-presenter.mjs";

export class ClienteComprasPresenter extends Presenter {
  constructor(model, view) {
    super(model, view);
    this.mensajesPresenter = new MensajesPresenter(this.model, "mensajes", "#mensajes");
  }

  get facturasRepo() {
    const id = libreriaSession.getUsuarioId();     // obtenemos el id del cliente logueado
    const cliente = this.model.getClientePorId(id); // recuperamos el cliente desde el modelo
    return cliente?.factura ?? [];                 // devolvemos sus facturas
  }

  get comprasBody() {
    return document.querySelector("#comprasBody");
  }

  get totalGeneralElement() {
    return document.querySelector("#totalGeneral");
  }

  async refresh() {
    await super.refresh();
    this.model.load();
    await this.mensajesPresenter.refresh();

    if (!libreriaSession.esCliente()) {
      this.mensajesPresenter.error("Acceso no autorizado");
      await this.mensajesPresenter.refresh();
      router.navigate("/libreria/index.html");
      return;
    }

    const facturas = this.facturasRepo?.getAll
      ? this.facturasRepo.getAll()
      : this.facturasRepo ?? [];

    if (!facturas || facturas.length === 0) {
      this.mensajesPresenter.error("No se encontraron facturas registradas.");
      await this.mensajesPresenter.refresh();
      return;
    }

    const facturasCliente = facturas.filter(
      (f) => 
        String(f.clienteId) === String(this.usuarioId) ||
        String(f.cliente?._id) === String(this.usuarioId)
    );

    if (facturasCliente.length === 0) {
      this.mensajesPresenter.error("No hay facturas asociadas a este cliente.");
      await this.mensajesPresenter.refresh();
      return;
    }

    this.comprasBody.innerHTML = "";
    let totalGeneral = 0;

    facturasCliente.forEach((factura) => {
      const numero = factura.numero; 
      const fecha = factura.fecha ?? "-";
      const total = Number(factura.total ?? 0);
      totalGeneral += total;

      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${numero}</td>
        <td>${fecha}</td>
        <td>${total.toFixed(2)}</td>
        <td>
          <button class="boton ver-factura" data-id="${factura._id ?? factura.id}">
            Ver
          </button>
        </td>
      `;
      this.comprasBody.appendChild(row);
    });

    this.totalGeneralElement.textContent = totalGeneral.toFixed(2);

    // 👁️ Botones "Ver"
    this.comprasBody.querySelectorAll(".ver-factura").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const idFactura = e.target.dataset.id;
        libreriaSession.setCompraSeleccionadaId(idFactura);
        router.navigate("/libreria/cliente-ver-compra.html");
      });
    });
  }
}