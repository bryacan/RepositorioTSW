export const ROL = {
  ADMIN: "ADMIN",
  CLIENTE: "CLIENTE",
};

export class LibreriaProxy {

  //////////////////*** Libros ***///////////////////

  //funciona
  async getLibros() { 
    let response = await fetch('http://localhost:3000/api/libros');
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //funciona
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
    
  //funciona
  async addLibro(obj) {
    let response = await fetch('http://localhost:3000/api/libros', {
      method: 'POST', body: JSON.stringify(obj),
      headers: { 'Content-Type': 'application/json;charset=utf-8' }
    });
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //funciona
  async setLibros(array) {
    let response = await fetch('http://localhost:3000/api/libros', {
      method: 'PUT',
      body: JSON.stringify(array),
      headers: { 'Content-Type': 'application/json;charset=utf-8' }
    });
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //NO SÉ si funciona
  async getLibroPorId(id) {
    let response = await fetch(`http://localhost:3000/api/libros/${id}`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //NO SÉ si funciona
  async getLibroPorIsbn(isbn) {
    let response = await fetch(`http://localhost:3000/api/libros/${isbn}`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //funciona
  async removeLibro(id) {
    let response = await fetch(`http://localhost:3000/api/libros/${id}`,
      { method: 'DELETE' });
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //funciona
  async updateLibro(obj) {
    let response = await fetch(`http://localhost:3000/api/libros/${obj._id}`, {
      method: 'PUT',
      body: JSON.stringify(obj),
      headers: { 'Content-Type': 'application/json;charset=utf-8' }
    });
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  ///////////////*** Usuario ***///////////////////

  //funciona
  async addUsuario(obj) {
    let response = await fetch('http://localhost:3000/api/usuarios', {
      method: 'POST', body: JSON.stringify(obj),
      headers: { 'Content-Type': 'application/json;charset=utf-8' }
    });
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //funciona
  async addCliente(obj) {
    let response = await fetch('http://localhost:3000/api/clientes', {
      method: 'POST', body: JSON.stringify(obj),
      headers: { 'Content-Type': 'application/json;charset=utf-8' }
    });
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //funciona
  async addAdmin(obj) {
    let response = await fetch('http://localhost:3000/api/admins', {
      method: 'POST', body: JSON.stringify(obj),
      headers: { 'Content-Type': 'application/json;charset=utf-8' }
    });
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //NO SÉ si funciona
  async getClientes() {
    let response = await fetch('http://localhost:3000/api/clientes');
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //NO SÉ si funciona
  async getAdmins() {
    let response = await fetch('http://localhost:3000/api/admins');
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //NO SE si funciona
  async getUsuarioPorId(id) {
    let response = await fetch(`http://localhost:3000/api/usuarios/${id}`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //NO SÉ si funciona
  async getUsuarioPorEmail(email) {
    let response = await fetch(`http://localhost:3000/api/usuarios/${email}`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //NO SÉ si funciona
  async getUsuarioPorDni(dni) {
    let response = await fetch(`http://localhost:3000/api/usuarios/${dni}`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //funciona
  async updateUsuario(obj) {
    let response = await fetch(`http://localhost:3000/api/usuarios/${obj._id}`, {
      method: 'PUT',
      body: JSON.stringify(obj),
      headers: { 'Content-Type': 'application/json;charset=utf-8' }
    });
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //NO SÉ si funciona
  async getClientePorEmail(email) {
    let response = await fetch(`http://localhost:3000/api/clientes/${email}`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //NO SÉ si funciona
  async getClientePorId(id) {
    let response = await fetch(`http://localhost:3000/api/clientes/${id}`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //NO SÉ si funciona
  async getAdministradorPorEmail(email) {
    let response = await fetch(`http://localhost:3000/api/admins/${email}`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //NO SÉ si funciona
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

  ///////////////*** Carro de la compra ***///////////////////

  async addClienteCarroItem(id, item) {
      let response = await fetch(`http://localhost:3000/api/clientes/${id}/carro/items`, {
        method: 'POST',
        // CORRECCIÓN: Enviar solo 'item' (el id ya va en la URL)
        body: JSON.stringify(item), 
        headers: { 'Content-Type': 'application/json;charset=utf-8' }
      });
      if (response.ok) { return await response.json(); } 
      else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  // CORREGIDO
  async setClienteCarroItemCantidad(id, index, cantidad) {
    // IMPORTANTE: Usar comillas invertidas ` ` para que ${id} e ${index} funcionen
    let response = await fetch(`http://localhost:3000/api/clientes/${id}/carro/items/${index}`, {
      method: 'PUT',
      // IMPORTANTE: Enviar un objeto JSON con la propiedad cantidad
      body: JSON.stringify({ cantidad: cantidad }), 
      headers: { 'Content-Type': 'application/json;charset=utf-8' }
    });

    if (response.ok) { 
        return await response.json(); 
    } else { 
        throw new Error(`Error ${response.status}: ${response.statusText}`); 
    }
  }

  //NO funciona
  async getCarroCliente(id) {
    let response = await fetch(`http://localhost:3000/api/clientes/${id}/carro`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //NO funciona
  async getFacturas() {
    let response = await fetch(`http://localhost:3000/api/facturas`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //NO funciona
  async getFacturasPorId(id) {
    let response = await fetch(`http://localhost:3000/api/facturas/${id}`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //NO funciona
  async getFacturasPorNumero(numero) {
    let response = await fetch(`http://localhost:3000/api/facturas/${numero}`);
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //NO funciona
  async facturarCompraCliente(obj) {
    let response = await fetch(`http://localhost:3000/api/facturas/`, {
      method: 'POST',
      body: JSON.stringify(obj),
      headers: { 'Content-Type': 'application/json;charset=utf-8' }
    });
    if (response.ok) { return await response.json(); } 
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

  //NO funciona
  async removefactura(id) {
    let response = await fetch(`http://localhost:3000/api/facturas/${id}`,
      { method: 'DELETE' });
    if (response.ok) { return await response.json(); }
    else { throw new Error(`Error ${response.status}: ${response.statusText}`); }
  }

}


export const proxy = new LibreriaProxy();