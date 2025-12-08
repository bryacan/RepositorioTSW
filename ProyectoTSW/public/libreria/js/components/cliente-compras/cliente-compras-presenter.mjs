import { Presenter } from "../../commons/presenter.mjs";
import { libreriaSession } from "../../commons/libreria-session.mjs";
import { router } from "../../commons/router.mjs";
import { MensajesPresenter } from "../mensajes/mensajes-presenter.mjs";

export class ClienteComprasPresenter extends Presenter {
  constructor(model, view) {
    super(model, view);
    this.mensajesPresenter = new MensajesPresenter(this.model, "mensajes", "#mensajes");
  }

  get comprasBody() {
    return document.querySelector("#comprasBody");
  }

  get totalGeneralElement() {
    return document.querySelector("#totalGeneral");
  }

  async refresh() {
    await super.refresh();
    await this.mensajesPresenter.refresh();

    if (!libreriaSession.esCliente()) {
      this.mensajesPresenter.error("Acceso no autorizado");
      await this.mensajesPresenter.refresh();
      router.navigate("/libreria/index.html");
      return;
    }

    try {
      // 1. CORRECCIÓN: Obtener el cliente de forma asíncrona
      const id = libreriaSession.getUsuarioId();
      const cliente = await this.model.getClientePorId(id);

      // 2. Extraer las facturas del cliente (o array vacío si no tiene)
      // ... (código anterior donde obtienes las facturas) ...
      
      const facturas = cliente?.factura ?? [];

      if (facturas.length === 0) {
        // CAMBIO: Usamos el presenter para mostrar el error en la caja roja de arriba
        this.mensajesPresenter.error("No se encontraron facturas registradas.");
        await this.mensajesPresenter.refresh();
        
        // Limpiamos la tabla por si acaso
        this.comprasBody.innerHTML = "";
        this.totalGeneralElement.textContent = "0,00";
        return;
      }

      // ... (resto del código para pintar las filas) ...

      this.comprasBody.innerHTML = "";
      let totalGeneral = 0;

      // 3. Iterar y pintar
      facturas.forEach((factura) => {
        const numero = factura.numero; 
        const fecha = factura.fecha ?? "-";
        const total = Number(factura.total ?? 0);
        totalGeneral += total;

        const row = document.createElement("tr");
        row.innerHTML = `
          <td>${numero}</td>
          <td>${fecha}</td>
          <td>${libreriaSession.formatearMoneda(total)}</td>
          <td>
            <button class="boton ver-factura" data-id="${factura._id ?? factura.id}">
              Ver
            </button>
          </td>
        `;
        this.comprasBody.appendChild(row);
      });

      this.totalGeneralElement.textContent = libreriaSession.formatearMoneda(totalGeneral);

      // 4. Asignar eventos a los botones
      this.comprasBody.querySelectorAll(".ver-factura").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const idFactura = e.target.dataset.id;
          libreriaSession.setCompraSeleccionadaId(idFactura);
          router.navigate("/libreria/cliente-ver-compra.html");
        });
      });

    } catch (err) {
      console.error(err);
      this.mensajesPresenter.error("Error cargando facturas: " + err.message);
      await this.mensajesPresenter.refresh();
    }
  }
}