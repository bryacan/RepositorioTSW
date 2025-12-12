import express from 'express';
import path from 'path';
import url from 'url';
import { model } from './public/libreria/js/model/model.mjs';
import { seed } from './public/libreria/js/model/seeder.mjs';

const STATIC_DIR = url.fileURLToPath(new URL('.', import.meta.url));
const PORT = 3000;

export const app = express();
app.use('/', express.static(path.join(STATIC_DIR, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* API REST */

// --- Libros ---
app.get('/api/libros', async (req, res) => {
  try {
    const { isbn, titulo } = req.query;
    if (isbn) {
      const libro = await model.getLibroPorIsbn(isbn);
      return libro ? res.json(libro) : res.status(404).json({ error: "Libro no encontrado" });
    }
    if (titulo) {
      const libro = await model.getLibroPorTitulo(titulo);
      return libro ? res.json(libro) : res.status(404).json({ error: "Libro no encontrado" });
    }
    const libros = await model.getLibros();
    res.json(libros);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/libros', async (req, res) => {
  try {
    const libros = await model.setLibros(req.body);
    res.json(libros);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/libros/:id', async (req, res) => {
  try {
    let libro = await model.getLibroPorId(req.params.id);
    if (!libro) res.status(404).json({ error: 'Libro no encontrado' });
    else res.json(libro);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/libros/:id', async (req, res) => {
  try {
    await model.removeLibro(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

app.put('/api/libros/:id', async (req, res) => {
  try {
    const data = { ...req.body, _id: req.params.id };
    const actualizado = await model.updateLibro(data);
    res.json(actualizado);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

app.post('/api/libros', async (req, res) => {
  try {
    let libro = await model.addLibro(req.body);
    res.json(libro);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- Usuarios ---
app.put('/api/usuarios/:id', async (req, res) => {
  try {
    const data = { ...req.body, _id: req.params.id };
    const usuario = await model.updateUsuario(data);
    if (!usuario) res.status(404).json({ error: 'Usuario no encontrado' });
    else res.json(usuario);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/usuarios/autenticar', async (req, res) => {
  try {
    let usuario = await model.autenticar(req.body);
    res.json(usuario);
  } catch (err) {
    res.status(401).json({ message: err.message });
  }
});

app.post('/api/usuarios', async (req, res) => {
  try {
    let usuario = await model.registrar(req.body);
    res.json(usuario);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.get('/api/usuarios/:id', async (req, res) => {
  try {
    let usuario = await model.getUsuarioPorId(req.params.id);
    if (!usuario) res.status(404).json({ error: 'Usuario no encontrado' });
    else res.json(usuario);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/usuarios/email/:email', async (req, res) => {
  try {
    let usuario = await model.getUsuarioPorEmail(req.params.email);
    if (!usuario) res.status(404).json({ error: 'Email no encontrado' });
    else res.json(usuario);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Clientes ---
app.get('/api/clientes', async (req, res) => {
  try {
    const { email, dni } = req.query;
    if (email) {
      const cliente = await model.getClientePorEmail(email);
      return cliente ? res.json(cliente) : res.status(404).json({ error: "Cliente no encontrado" });
    }
    if (dni) {
      const usuario = await model.getUsuarioPorDni(dni);
      if (usuario && usuario.rol === 'CLIENTE') return res.json(usuario);
      return res.status(404).json({ error: "Cliente no encontrado" });
    }
    const clientes = await model.getClientes(); 
    res.json(clientes); 
  } catch (err) {
    res.status(500).json({ message: err.message }); 
  }
});

app.put('/api/clientes', async (req, res) => {
  try {
    const clientes = await model.setClientes(req.body);
    res.json(clientes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/clientes', async (req, res) => {
  try {
    let usuario = await model.addCliente(req.body);
    res.json(usuario);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.get('/api/clientes/:id', async (req, res) => {
  try {
    let cliente = await model.getClientePorId(req.params.id);
    if (!cliente) res.status(404).json({ error: 'Cliente no encontrado' });
    else res.json(cliente);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Admins ---
app.get('/api/admins', async (req, res) => {
  try {
    const admins = await model.getAdmins();
    res.json(admins);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put('/api/admins', async (req, res) => {
  try {
    const admins = await model.setAdmins(req.body);
    res.json(admins);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- Carro y Facturas ---
app.post('/api/clientes/:id/carro/items', async (req, res) => {
    try {
        const result = await model.addClienteCarroItem(req.params.id, req.body);
        res.json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.put('/api/clientes/:id/carro/items/:index', async (req, res) => {
  try {
    await model.setClienteCarroItemCantidad(req.params.id, parseInt(req.params.index), req.body.cantidad);
    res.json({ ok: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/clientes/:id/carro', async (req, res) => {
  try {
    const carro = await model.getCarroCliente(req.params.id);
    res.json(carro);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/facturas', async (req, res) => {
  try {
    const factura = await model.facturarCompraCliente(req.body);
    res.json(factura);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/facturas', async (req, res) => {
  try {
    const facturas = await model.getFacturas();
    res.json(facturas);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.use('/libreria*', (req, res) => {
  res.sendFile(path.join(STATIC_DIR, 'public/libreria/index.html'));
});

app.all('*', (req, res) => {
  res.status(404).send('Not Found');
});

// ... (resto del código igual)

// DETECCIÓN ROBUSTA:
// Comprobamos si alguno de los argumentos de ejecución incluye la palabra 'mocha'.
const esTest = process.argv.some(arg => arg.includes('mocha'));

// Si NO estamos en modo test, ejecutamos el seed y levantamos el servidor.
if (!esTest) {
  // Usamos await para asegurar que los datos estén listos antes de recibir peticiones
  await seed(); 
  
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}