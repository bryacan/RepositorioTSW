// /public/libreria/js/model/proxy.mjs

import { Libreria, ROL, model as localModel } from './libreria.mjs';

// Reexportamos el ROL para que el resto del código pueda usarlo igual
export { ROL };

export class LibreriaProxy {
  constructor({ mode = 'local', baseUrl = '/api', localInstance } = {}) {
    this.mode = mode;                 // 'local' (modelo antiguo) o 'rest' (API ReST)
    this.baseUrl = baseUrl;           // cuando pases a API
    this.local = localInstance ?? localModel ?? new Libreria();
  }

  get isLocal() {
    return this.mode === 'local';
  }

  // =========================
  //  MÉTODO GENÉRICO REST
  // =========================
  // Lo dejarás preparado para cuando exista el backend
  async request(path, { method = 'GET', body } = {}) {
    const options = { method, headers: {} };

    if (body !== undefined) {
      options.headers['Content-Type'] = 'application/json;charset=utf-8';
      options.body = JSON.stringify(body);
    }

    const response = await fetch(`${this.baseUrl}${path}`, options);

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Error ${response.status}: ${response.statusText || text}`);
    }

    // Asumimos respuestas JSON
    return await response.json();
  }

  // =====================================================
  //                      LIBROS
  // =====================================================

  async getLibros() {
    if (this.isLocal) return this.local.getLibros();
    return await this.request('/libros');
  }

  async setLibros(libros) {
    if (this.isLocal) return this.local.setLibros(libros);
    return await this.request('/libros', { method: 'PUT', body: libros });
  }

  async addLibro(obj) {
    if (this.isLocal) return this.local.addLibro(obj);
    return await this.request('/libros', { method: 'POST', body: obj });
  }

  async getLibroPorId(id) {
    if (this.isLocal) return this.local.getLibroPorId(id);
    return await this.request(`/libros/${id}`);
  }

  async getLibroPorIsbn(isbn) {
    if (this.isLocal) return this.local.getLibroPorIsbn(isbn);

    const url = new URL(`${this.baseUrl}/libros`, window.location.origin);
    url.searchParams.set('isbn', isbn);
    const res = await fetch(url.toString());
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Error ${res.status}: ${res.statusText || text}`);
    }
    return await res.json();
  }

  async getLibroPorTitulo(titulo) {
    if (this.isLocal) return this.local.getLibroPorTitulo(titulo);

    const url = new URL(`${this.baseUrl}/libros`, window.location.origin);
    url.searchParams.set('titulo', titulo);
    const res = await fetch(url.toString());
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Error ${res.status}: ${res.statusText || text}`);
    }
    return await res.json();
  }

  async removeLibro(id) {
    if (this.isLocal) return this.local.removeLibro(id);
    return await this.request(`/libros/${id}`, { method: 'DELETE' });
  }

  async updateLibro(obj) {
    if (this.isLocal) return this.local.updateLibro(obj);
    return await this.request(`/libros/${obj._id}`, { method: 'PUT', body: obj });
  }

  // =====================================================
  //                      USUARIOS
  // =====================================================

  async addUsuario(obj) {
    if (this.isLocal) return this.local.addUsuario(obj);
    return await this.request('/usuarios', { method: 'POST', body: obj });
  }

  async addCliente(obj) {
    if (this.isLocal) return this.local.addCliente(obj);
    return await this.request('/clientes', { method: 'POST', body: obj });
  }

  async addAdmin(obj) {
    if (this.isLocal) return this.local.addAdmin(obj);
    return await this.request('/admins', { method: 'POST', body: obj });
  }

  async getClientes() {
    if (this.isLocal) return this.local.getClientes();
    return await this.request('/clientes');
  }

  async getAdmins() {
    if (this.isLocal) return this.local.getAdmins();
    return await this.request('/admins');
  }

  async getUsuarioPorId(id) {
    if (this.isLocal) return this.local.getUsuarioPorId(id);
    return await this.request(`/usuarios/${id}`);
  }

  async getUsuarioPorEmail(email) {
    if (this.isLocal) return this.local.getUsuarioPorEmail(email);
    const url = new URL(`${this.baseUrl}/usuarios`, window.location.origin);
    url.searchParams.set('email', email);
    const res = await fetch(url.toString());
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Error ${res.status}: ${res.statusText || text}`);
    }
    return await res.json();
  }

  async getUsuarioPorDni(dni) {
    if (this.isLocal) return this.local.getUsuarioPorDni(dni);
    const url = new URL(`${this.baseUrl}/usuarios`, window.location.origin);
    url.searchParams.set('dni', dni);
    const res = await fetch(url.toString());
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Error ${res.status}: ${res.statusText || text}`);
    }
    return await res.json();
  }

  async updateUsuario(obj) {
    if (this.isLocal) return this.local.updateUsuario(obj);
    return await this.request(`/usuarios/${obj._id}`, { method: 'PUT', body: obj });
  }

  async getClientePorEmail(email) {
    if (this.isLocal) return this.local.getClientePorEmail(email);
    const url = new URL(`${this.baseUrl}/clientes`, window.location.origin);
    url.searchParams.set('email', email);
    const res = await fetch(url.toString());
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Error ${res.status}: ${res.statusText || text}`);
    }
    return await res.json();
  }

  async getClientePorId(id) {
    if (this.isLocal) return this.local.getClientePorId(id);
    return await this.request(`/clientes/${id}`);
  }

  async getAdministradorPorEmail(email) {
    if (this.isLocal) return this.local.getAdministradorPorEmail(email);
    const url = new URL(`${this.baseUrl}/admins`, window.location.origin);
    url.searchParams.set('email', email);
    const res = await fetch(url.toString());
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Error ${res.status}: ${res.statusText || text}`);
    }
    return await res.json();
  }

  // Versión genérica (igual que tu modelo)
  async autenticar(obj) {
    if (this.isLocal) return this.local.autenticar(obj);
    return await this.request('/auth/login', { method: 'POST', body: obj });
  }

  // Atajo cómodo si en el front usas autenticarCliente/autenticarAdmin
  async autenticarCliente({ email, password }) {
    return await this.autenticar({ email, password, rol: ROL.CLIENTE });
  }

  async autenticarAdmin({ email, password }) {
    return await this.autenticar({ email, password, rol: ROL.ADMIN });
  }

  async registrar(obj) {
    if (this.isLocal) return this.local.registrar(obj);
    return await this.request('/usuarios/registrar', { method: 'POST', body: obj });
  }

  // =====================================================
  //                      CARRO
  // =====================================================

  async addClienteCarroItem(idCliente, item) {
    if (this.isLocal) return this.local.addClienteCarroItem(idCliente, item);
    return await this.request(`/clientes/${idCliente}/carro/items`, {
      method: 'POST',
      body: item
    });
  }

  async setClienteCarroItemCantidad(idCliente, index, cantidad) {
    if (this.isLocal) return this.local.setClienteCarroItemCantidad(idCliente, index, cantidad);
    return await this.request(`/clientes/${idCliente}/carro/items/${index}`, {
      method: 'PUT',
      body: { cantidad }
    });
  }

  async getCarroCliente(idCliente) {
    if (this.isLocal) return this.local.getCarroCliente(idCliente);
    return await this.request(`/clientes/${idCliente}/carro`);
  }

  // =====================================================
  //                      FACTURAS
  // =====================================================

  async getFacturas() {
    if (this.isLocal) return this.local.getFacturas();
    return await this.request('/facturas');
  }

  async getFacturaPorId(id) {
    if (this.isLocal) return this.local.getFacturaPorId(id);
    return await this.request(`/facturas/${id}`);
  }

  async getFacturaPorNumero(numero) {
    if (this.isLocal) return this.local.getFacturaPorNumero(numero);

    const url = new URL(`${this.baseUrl}/facturas`, window.location.origin);
    url.searchParams.set('numero', numero);
    const res = await fetch(url.toString());
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Error ${res.status}: ${res.statusText || text}`);
    }
    return await res.json();
  }

  async facturarCompraCliente(obj) {
    if (this.isLocal) return this.local.facturarCompraCliente(obj);
    return await this.request('/facturas', { method: 'POST', body: obj });
  }

  async removeFactura(id) {
    if (this.isLocal) return this.local.removeFactura(id);
    return await this.request(`/facturas/${id}`, { method: 'DELETE' });
  }

  // =====================================================
  //                  PERSISTENCIA LOCAL
  // =====================================================

  async save() {
    if (this.isLocal && typeof this.local.save === 'function') {
      return this.local.save();
    }
    // en modo REST, normalmente el servidor persiste, así que no harías nada aquí
  }

  async load() {
    if (this.isLocal && typeof this.local.load === 'function') {
      return this.local.load();
    }
    // en modo REST, probablemente no uses esto
  }
}

// Instancia única que usarás en toda la app (de momento modo 'local')
export const proxy = new LibreriaProxy({
  mode: 'local',
  localInstance: localModel
  // cuando tengáis API:
  // mode: 'rest',
  // baseUrl: '/api'
});
