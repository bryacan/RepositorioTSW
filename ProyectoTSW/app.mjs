import express from 'express';
import path from 'path';
import url from 'url';
import { model } from './public/libreria/js/model/model.mjs';

const STATIC_DIR = url.fileURLToPath(new URL('.', import.meta.url));
const PORT = 3000;

export const app = express();
app.use('/', express.static(path.join(STATIC_DIR, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* API REST */

app.get('/api/libros', (req, res) => {
  const { isbn, titulo } = req.query;

  if (isbn) {
    const libro = model.getLibroPorIsbn(isbn);
    return libro 
      ? res.json(libro) 
      : res.status(404).json({ error: "Libro no encontrado" });
  }

  if (titulo) {
    const libro = model.getLibroPorTitulo(titulo);
    return libro 
      ? res.json(libro) 
      : res.status(404).json({ error: "Libro no encontrado" });
  }

  return res.json(model.getLibros());
});

app.put('/api/libros', function (req, res, next) {
  console.log(req.body);
  model.setLibros(req.body);
  res.json(model.getLibros());
});

app.get('/api/libros/:id', function (req, res, next) {
  let id = req.params.id;
  if (!id) res.status(400).json({ error: 'Id no definido' });
  else {
    let libro = model.getLibroPorId(id);
    if (!libro) res.status(404).json({ error: 'Libro no encontrado' });
    else res.json(libro);
  }
});

app.delete('/api/libros/:id', function (req, res, next) {
  let id = req.params.id;
  if (!id) res.status(400).json({ error: 'Id no definido' });
  else {
    let libro = model.getLibroPorId(id);
    if (!libro) res.status(404).json({ error: 'Libro no encontrado' });
    else {
      model.removeLibro(id);
      res.json({ ok: true });
    }
  }
});

app.put('/api/libros/:id', function (req, res, next) {
  let id = req.params.id;
  if (!id) res.status(500).json({ error: 'ID no definido' });
  else {
    let libro = model.getLibroPorId(id);
    if (!libro) res.status(404).json({ error: 'Libro no encontrado' });
    else {
      libro = Object.assign(libro, req.body);
      model.updateLibro(libro);
      res.json(model.getLibroPorId(id));
    }
  }
});

app.post('/api/libros', function (req, res, next) {
  let obj = req.body;
  console.log(obj);
  let libro = model.addLibro(obj);
  res.json(libro);
});

/* Usuarios REST API */

app.post('/api/usuarios/autenticar', function (req, res, next) {
  console.log('/api/usuarios/autenticar')
  console.log(req.body)
  try {
    let usuario = model.autenticar(req.body);
    console.log('USR RET: ',usuario)
    res.json(usuario);
  } catch (err) {
    console.error(err);
    res.status(401).json({ message: err.message })
  }
})

app.post('/api/usuarios', function (req, res, next) {
  console.log('/api/usuarios')
  try {
    let usuario = model.registrar(req.body);
    console.log(usuario);
    res.json(usuario);
  } catch (err) {
    console.error(err);
    res.status(401).json({ message: err.message })
  }
})

// app.use('/libreria*', (req, res) => {
//   res.sendFile(path.join(STATIC_DIR, 'public/libreria/index.html'));
// });

app.use('/libreria*', (req, res) => {
  res.sendFile(path.join(STATIC_DIR, 'public/libreria/index.html'));
});

app.all('*', function (req, res, next) {
  console.error(`${req.originalUrl} not found!`);
  res.status(404).send('<html><head><title>Not Found</title></head><body><h1>Not found!</h1></body></html>')
})

app.listen(PORT, function () {
  console.log(`Static HTTP server listening on ${PORT}`)
})