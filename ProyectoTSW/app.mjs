// import express from 'express';
// import path from 'path';
// import url from 'url';
// import { model } from './public/libreria/js/model/model.mjs';
// import { seed } from './public/libreria/js/model/seeder.mjs';
// seed();

// const STATIC_DIR = url.fileURLToPath(new URL('.', import.meta.url));
// const PORT = 3000;

// export const app = express();
// app.use('/', express.static(path.join(STATIC_DIR, 'public')));
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// /* API REST */

// //////////////* Libros REST API *////////////////

// //probado en postman
// app.get('/api/libros', (req, res) => {
//   const { isbn, titulo } = req.query;

//   if (isbn) {
//     const libro = model.getLibroPorIsbn(isbn);
//     return libro 
//       ? res.json(libro) 
//       : res.status(404).json({ error: "Libro no encontrado" });
//   }

//   if (titulo) {
//     const libro = model.getLibroPorTitulo(titulo);
//     return libro 
//       ? res.json(libro) 
//       : res.status(404).json({ error: "Libro no encontrado" });
//   }

//   return res.json(model.getLibros());
// });

// app.put('/api/libros', function (req, res, next) {
//   console.log(req.body);
//   model.setLibros(req.body);
//   res.json(model.getLibros());
// });

// //probado en postman
// app.get('/api/libros/:id', function (req, res, next) {
//   let id = req.params.id;
//   if (!id) res.status(400).json({ error: 'Id no definido' });
//   else {
//     let libro = model.getLibroPorId(id);
//     if (!libro) res.status(404).json({ error: 'Libro no encontrado' });
//     else res.json(libro);
//   }
// });

// app.delete('/api/libros/:id', function (req, res, next) {
//   let id = req.params.id;
//   if (!id) res.status(400).json({ error: 'Id no definido' });
//   else {
//     let libro = model.getLibroPorId(id);
//     if (!libro) res.status(404).json({ error: 'Libro no encontrado' });
//     else {
//       model.removeLibro(id);
//       res.json({ ok: true });
//     }
//   }
// });

// app.put('/api/libros/:id', function (req, res, next) {
//   let id = req.params.id;
//   if (!id) res.status(500).json({ error: 'ID no definido' });
//   else {
//     let libro = model.getLibroPorId(id);
//     if (!libro) res.status(404).json({ error: 'Libro no encontrado' });
//     else {
//       libro = Object.assign(libro, req.body);
//       model.updateLibro(libro);
//       res.json(model.getLibroPorId(id));
//     }
//   }
// });

// app.post('/api/libros', function (req, res, next) {
//   let obj = req.body;
//   console.log(obj);
//   let libro = model.addLibro(obj);
//   res.json(libro);
// });

// //////////////* Usuarios REST API *////////////////

// app.put('/api/usuarios/:id', function (req, res, next) {
//   let id = req.params.id;
//   if (!id) res.status(500).json({ error: 'ID no definido' });
//   else {
//     let usuario = model.getUsuarioPorId(id);
//     if (!usuario) res.status(404).json({ error: 'Usuario no encontrado' });
//     else {
//       usuario = Object.assign(usuario, req.body);
//       model.updateUsuario(usuario);
//       res.json(model.getUsuarioPorId(id));
//     }
//   }
// });

// app.post('/api/usuarios/autenticar', function (req, res, next) {
//   console.log('/api/usuarios/autenticar')
//   console.log(req.body)
//   try {
//     let usuario = model.autenticar(req.body);
//     console.log('USR RET: ',usuario)
//     res.json(usuario);
//   } catch (err) {
//     console.error(err);
//     res.status(401).json({ message: err.message })
//   }
// })

// app.post('/api/usuarios', function (req, res, next) {
//   console.log('/api/usuarios')
//   try {
//     let usuario = model.registrar(req.body);
//     console.log(usuario);
//     res.json(usuario);
//   } catch (err) {
//     console.error(err);
//     res.status(401).json({ message: err.message })
//   }
// })

// //probado en postman
// app.get('/api/usuarios/:id', function (req, res, next) {
//   // console.log('GET /api/clientes/:id');
//   let id = req.params.id;
//   if (!id) {
//     res.status(400).json({ error: 'ID no definido' });
//   } else {
//     try {
//       let usuario = model.getUsuarioPorId(id);
//       if (!usuario) {
//         res.status(404).json({ error: 'Usuario no encontrado' });
//       } else {
//         res.json(usuario);
//       }
//     } catch (err) {
//       res.status(500).json({ error: err.message });
//     }
//   }
// });

// //NO VA en postman, por que coge el mismo path que get por id, hay que poner una ruta diferente como /api/usuarios/email/:email
// app.get('/api/usuarios/email/:email', function (req, res, next) {
//   console.log('Buscando email:');
//   let email = req.params.email;
//   if (!email) {
//     res.status(400).json({ error: 'email no definido' });
//   } else {
//     try {
//       let usuario = model.getUsuarioPorEmail(email);
//       if (!usuario) {
//         res.status(404).json({ error: 'Email no encontrado' });
//       } else {
//         res.json(usuario);
//       }
//     } catch (err) {
//       res.status(500).json({ error: err.message });
//     }
//   }
// });

// /* Clientes REST API */

// app.get('/api/clientes', function (req, res) {
//   // console.log('GET /api/clientes');
//   try {
//     const { email, dni } = req.query; // <-- Obtener los parámetros de consulta

//     // 1. Búsqueda por Email
//     if (email) {
//       const cliente = model.getClientePorEmail(email);
//       return cliente
//         ? res.json(cliente) 
//         : res.status(404).json({ error: "Cliente no encontrado por email" });
//     }

//     // 2. Búsqueda por DNI
//     if (dni) {
//       const usuario = model.getUsuarioPorDni(dni);
//       if (usuario && usuario.rol === 'CLIENTE') {
//         return res.json(usuario);
//       } else {
//         return res.status(404).json({ error: "Cliente no encontrado por DNI" });
//       }
//     }
    
//     // 3. Devolver todos los clientes (comportamiento original)
//     const clientes = model.getClientes(); 
//     console.log("API GET CLIENTES:", clientes);
//     res.json(clientes); 

//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: 'Error al obtener los clientes' }); 
//   }
// });

// app.put('/api/clientes', function (req, res, next) {
//   try {
//     const nuevosClientes = req.body;
    
//     // 1. Limpiar todos los clientes existentes en el modelo
//     let clientesActuales = model.getClientes();
//     clientesActuales.forEach(cliente => {
//         // La forma más segura de "eliminar" es filtrar el array principal `model.usuarios`
//         model.usuarios = model.usuarios.filter(u => u._id !== cliente._id);
//     });

//     // 2. Agregar los nuevos clientes (esto les asignará nuevos _id)
//     nuevosClientes.forEach(clienteData => {
//         // Tu función addCliente en model.mjs hace la validación y asigna el ID.
//         // Asignamos el rol CLIENTE para asegurar que se use addCliente en el modelo,
//         // ya que `registrar` que usas, lo haría.
//         clienteData.rol = 'CLIENTE'; 
//         model.addCliente(clienteData);
//     });

//     // 3. Devolver la lista final de clientes
//     res.json(model.getClientes());

//   } catch (err) {
//     console.error("Error en PUT /api/clientes:", err.message);
//     // Si hay un error (ej. DNI repetido, error en model.addCliente), devolvemos 400
//     res.status(400).json({ message: err.message }); 
//   }
// });

// app.post('/api/clientes', function (req, res, next) {
//   // console.log('POST /api/clientes');
//   try {
//     let usuario = model.addCliente(req.body);
//     res.json(usuario);
//   } catch (err) {
//     console.error(err);
//     res.status(401).json({ message: err.message })
//   }
// })

// app.get('/api/clientes/:id', function (req, res, next) {
//   // console.log('GET /api/clientes/:id');
//   let id = req.params.id;
//   if (!id) {
//     res.status(400).json({ error: 'ID no definido' });
//   } else {
//     try {
//       let cliente = model.getClientePorId(id);
//       if (!cliente) {
//         res.status(404).json({ error: 'Cliente no encontrado' });
//       } else {
//         res.json(cliente);
//       }
//     } catch (err) {
//       res.status(500).json({ error: err.message });
//     }
//   }
// });

// /* Admins REST API */

// app.get('/api/admins', function (req, res) {
//   // console.log('GET /api/admins');
//   try {
//     const admins = model.getAdmins(); // Llama al método para obtener los admins
//     res.json(admins); // Envía la lista de admins como respuesta en formato JSON
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: 'Error al obtener los admins' }); // Manejo de errores
//   }
// });

// app.put('/api/admins', function (req, res, next) {
//   try {
//     const nuevosAdmins = req.body;
    
//     // 1. Limpiar todos los administradores existentes en el modelo
//     let adminsActuales = model.getAdmins();
//     adminsActuales.forEach(admin => {
//         // Eliminar del array principal `model.usuarios`
//         model.usuarios = model.usuarios.filter(u => u._id !== admin._id);
//     });

//     // 2. Agregar los nuevos administradores
//     nuevosAdmins.forEach(adminData => {
//         // Asignamos el rol ADMIN para que model.addAdmin() pueda crearlo.
//         adminData.rol = 'ADMIN'; 
//         model.addAdmin(adminData);
//     });

//     // 3. Devolver la lista final de administradores
//     res.json(model.getAdmins());

//   } catch (err) {
//     console.error("Error en PUT /api/admins:", err.message);
//     res.status(400).json({ message: err.message }); 
//   }
// });

// app.post('/api/clientes/:id/carro/items', (req, res) => {
//     const id = req.params.id;
//     const item = req.body;
//     try {
//         // CORRECCIÓN: Pasar 'id' directamente, no como objeto { _id: id }
//         res.json(model.addClienteCarroItem(id, item));
//     } catch (error) {
//         res.status(400).json({ error: error.message });
//     }
// });

// // ... (código existente)

// // NUEVA RUTA: Actualizar cantidad de un ítem del carro
// app.put('/api/clientes/:id/carro/items/:index', (req, res) => {
//   const id = req.params.id;
//   const index = parseInt(req.params.index);
//   const { cantidad } = req.body;

//   try {
//     // 1. Llamar al modelo para actualizar
//     model.setClienteCarroItemCantidad(id, index, cantidad);
    
//     // 2. Guardar los cambios en localStorage para que persistan
//     model.save();
    
//     // 3. Responder éxito
//     res.json({ ok: true });
//   } catch (error) {
//     console.error(error);
//     res.status(400).json({ error: error.message });
//   }
// });

// // Ruta para crear facturas (PAGAR)
// app.post('/api/facturas', (req, res) => {
//   try {
//     const factura = model.facturarCompraCliente(req.body);
//     model.save(); // Importante guardar cambios (vaciar carro, guardar factura)
//     res.json(factura);
//   } catch (err) {
//     console.error(err);
//     res.status(400).json({ error: err.message });
//   }
// });

// // app.use('/libreria*', (req, res) => {
// //   res.sendFile(path.join(STATIC_DIR, 'public/libreria/index.html'));
// // });

// app.use('/libreria*', (req, res) => {
//   res.sendFile(path.join(STATIC_DIR, 'public/libreria/index.html'));
// });

// app.all('*', function (req, res, next) {
//   console.error(`${req.originalUrl} not found!`);
//   res.status(404).send('<html><head><title>Not Found</title></head><body><h1>Not found!</h1></body></html>')
// })

// app.listen(PORT, function () {
//   console.log(`Static HTTP server listening on ${PORT}`)
// })


import express from 'express';
import path from 'path';
import url from 'url';
import { model } from './public/libreria/js/model/model.mjs';
//import { seed } from './public/libreria/js/model/seeder.mjs';

const STATIC_DIR = url.fileURLToPath(new URL('.', import.meta.url));
const PORT = 3000;

export const app = express();
app.use('/', express.static(path.join(STATIC_DIR, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// seed();  <-- COMENTADO para no interferir con tests. Descomentar para uso manual.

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
      // El test espera un objeto, no array, si busca por título exacto o similar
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

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});