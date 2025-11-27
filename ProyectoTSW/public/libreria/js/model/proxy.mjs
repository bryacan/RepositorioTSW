export const ROL = {
  ADMIN: "ADMIN",
  CLIENTE: "CLIENTE",
};

export class LibreriaProxy {
  /**
   * Libros
   */
  async getLibros() {
    let response = await fetch('http://localhost:3000/api/libros');
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async registrar(obj) {
    let response = await fetch('/api/usuarios', {
      method: 'POST',
      body: JSON.stringify(obj),
      headers: { 'Content-Type': 'application/json;charset=utf-8' }
    });
    if (response.ok) {
      return await response.json();
    } else {
      throw new Error(`Error ${response.status}: ${response.statusText}`);
    }
  }
    
  async addLibro(obj) {
    let response = await fetch('http://localhost:3000/api/libros', {
      method: 'POST', body: JSON.stringify(obj),
      headers: { 'Content-Type': 'application/json;charset=utf-8' }
    });
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async setLibros(array) {
    let response = await fetch('http://localhost:3000/api/libros', {
      method: 'PUT',
      body: JSON.stringify(array),
      headers: { 'Content-Type': 'application/json;charset=utf-8' }
    });
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async getLibroPorId(id) {
    let response = await fetch(`http://localhost:3000/api/libros/${id}`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async getLibroPorIsbn(isbn) {
    let response = await fetch(`http://localhost:3000/api/libros/${isbn}`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async removeLibro(id) {
    let response = await fetch(`http://localhost:3000/api/libros/${id}`,
      { method: 'DELETE' });
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async updateLibro(obj) {
    let response = await fetch(`http://localhost:3000/api/libros/${obj._id}`, {
      method: 'PUT',
      body: JSON.stringify(obj),
      headers: { 'Content-Type': 'application/json;charset=utf-8' }
    });
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }
  /**
   * Usuario
   */
  async addUsuario(obj) {
    let response = await fetch('http://localhost:3000/api/usuarios', {
      method: 'POST', body: JSON.stringify(obj),
      headers: { 'Content-Type': 'application/json;charset=utf-8' }
    });
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async addCliente(obj) {
    let response = await fetch('http://localhost:3000/api/clientes', {
      method: 'POST', body: JSON.stringify(obj),
      headers: { 'Content-Type': 'application/json;charset=utf-8' }
    });
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async addAdmin(obj) {
    let response = await fetch('http://localhost:3000/api/admins', {
      method: 'POST', body: JSON.stringify(obj),
      headers: { 'Content-Type': 'application/json;charset=utf-8' }
    });
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async getClientes() {
    let response = await fetch('http://localhost:3000/api/clientes');
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async getAdmins() {
    let response = await fetch('http://localhost:3000/api/admins');
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async getUsuarioPorId(id) {
    let response = await fetch(`http://localhost:3000/api/usuarios/${id}`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async getUsuarioPorEmail(email) {
    let response = await fetch(`http://localhost:3000/api/usuarios/${email}`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async getUsuarioPorDni(dni) {
    let response = await fetch(`http://localhost:3000/api/usuarios/${dni}`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async updateUsuario(obj) {
    let response = await fetch(`http://localhost:3000/api/usuarios/${obj._id}`, {
      method: 'PUT',
      body: JSON.stringify(obj),
      headers: { 'Content-Type': 'application/json;charset=utf-8' }
    });
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async getClientePorEmail(email) {
    let response = await fetch(`http://localhost:3000/api/clientes/${email}`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async getClientePorId(id) {
    let response = await fetch(`http://localhost:3000/api/clientes/${id}`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async getAdministradorPorEmail(email) {
    let response = await fetch(`http://localhost:3000/api/admins/${email}`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async autenticar(obj) {
    let response = await fetch('/api/usuarios/autenticar', {
      method: 'POST',
      body: JSON.stringify(obj),
      headers: { 'Content-Type': 'application/json;charset=utf-8' }
    });
    if (response.ok) {
      return await response.json();
    } else {
      throw new Error(`Error ${response.status}: ${response.statusText}`);
    }
  }

  async addClienteCarroItem(id, item) {
    let response = await fetch(`http://localhost:3000/api/clientes/${id}/carro/items`, {
      method: 'POST',
      body: JSON.stringify({ id, item }),
      headers: { 'Content-Type': 'application/json;charset=utf-8' }
    });
    if (response.ok) { return await response.json(); } 
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async setClienteCarroItemCantidad(id, index, cantidad) {
    let response = await fetch('http://localhost:3000/api/clientes/${id}/carro/items/:index', {
      method: 'PUT',
      body: JSON.stringify(id, index, cantidad),
      headers: { 'Content-Type': 'application/json;charset=utf-8' }
    });
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async getCarroCliente(id) {
    let response = await fetch(`http://localhost:3000/api/clientes/${id}/carro`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async getFacturas() {
    let response = await fetch(`http://localhost:3000/api/facturas`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async getFacturasPorId(id) {
    let response = await fetch(`http://localhost:3000/api/facturas/${id}`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async getFacturasPorNumero(numero) {
    let response = await fetch(`http://localhost:3000/api/facturas/${numero}`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async facturarCompraCliente(obj) {
    let response = await fetch(`http://localhost:3000/api/facturas/`, {
      method: 'POST',
      body: JSON.stringify(obj),
      headers: { 'Content-Type': 'application/json;charset=utf-8' }
    });
    if (response.ok) { return await response.json(); } 
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  async removefactura(id) {
    let response = await fetch(`http://localhost:3000/api/facturas/${id}`,
      { method: 'DELETE' });
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

}


export const proxy = new LibreriaProxy();