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

app.get('/api/libros', function (req, res, next) {
  res.json(model.getLibros());
});

app.put('/api/libros', function (req, res, next) {
  console.log(req.body);
  model.setLibros(req.body);
  res.json(model.getLibros());
});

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