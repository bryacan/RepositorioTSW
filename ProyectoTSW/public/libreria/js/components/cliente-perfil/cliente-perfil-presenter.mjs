import { Presenter } from "../../commons/presenter.mjs";
import { libreriaSession } from "../../commons/libreria-session.mjs";
import { router } from "../../commons/router.mjs";
import { MensajesPresenter } from "../mensajes/mensajes-presenter.mjs";

export class ClientePerfilPresenter extends Presenter {
    constructor(model, view) {
        super(model, view);
        this.mensajesPresenter = new MensajesPresenter(model, 'mensajes', '#mensajes');
    }

    get dniInput() { return document.querySelector("#dniInput"); }
    get nombreInput() { return document.querySelector("#nombreInput"); }
    get apellidosInput() { return document.querySelector("#apellidosInput"); }
    get direccionInput() { return document.querySelector("#direccionInput"); }
    get emailInput() { return document.querySelector("#emailInput"); }
    get passwordInput() { return document.querySelector("#passwordInput"); }
    get guardarButton() { return document.querySelector("#guardarInput"); }

    get usuarioObject() {
        return {
            _id: this.usuarioActual._id,
            dni: this.dniInput.value,
            nombre: this.nombreInput.value,
            apellidos: this.apellidosInput.value,
            direccion: this.direccionInput.value,
            email: this.emailInput.value,
            password: this.passwordInput.value,
            rol: this.usuarioActual.rol
        };
    }

    cargarDatosUsuario() {
        const u = this.usuarioActual;
        if (!u) {
            console.warn("No hay usuario autenticado, redirigiendo...");
            router.navigate("/libreria/invitado-ingreso.html");
            return;
        }

        this.dniInput.value = u.dni ?? "";
        this.nombreInput.value = u.nombre ?? "";
        this.apellidosInput.value = u.apellidos ?? "";
        this.direccionInput.value = u.direccion ?? "";
        this.emailInput.value = u.email ?? "";
        this.passwordInput.value = u.password ?? "";
    }

    validarEmailDuplicado(email) {
        const existente = this.model.getUsuarioPorEmail(email);
        return existente && existente._id !== this.usuarioActual._id;
    }

    async guardarClick(event) {
        event.preventDefault();
        try {
            const nuevoEmail = this.emailInput.value.trim();

            if (this.validarEmailDuplicado(nuevoEmail)) {
                throw new Error("El correo electrónico ya está registrado por otro usuario.");
            }

            const actualizado = this.model.updateUsuario(this.usuarioObject);
            this.model.save();

            libreriaSession.ingreso(actualizado);
            
           // this.mensajesPresenter.mensaje('Perfil actualizado correctamente');
           // await this.mensajesPresenter.refresh();

           // setTimeout(() => {
           //     router.navigate("/libreria/cliente-home.html");
           // }, 1500);
            await this.mensajesPresenter.mensaje('Perfil actualizado correctamente');
            router.navigate("/libreria/cliente-home.html");

        } catch (err) {
            console.error(err);
            this.mensajesPresenter.error("Error al guardar el perfil: " + err.message);
            await this.mensajesPresenter.refresh();
        }
    }


    async refresh() {
        await super.refresh();
        await this.mensajesPresenter.refresh();

        this.model.load();

        const usuarioId = libreriaSession.getUsuarioId();
        this.usuarioActual = this.model.getUsuarioPorId(usuarioId);

        if (!this.usuarioActual) {
            console.warn("Usuario no encontrado, redirigiendo...");
            router.navigate("/libreria/invitado-ingreso.html");
            return;
        }

        this.cargarDatosUsuario();
        this.guardarButton.onclick = (event) => this.guardarClick(event);
    }
}
