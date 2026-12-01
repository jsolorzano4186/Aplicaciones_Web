// Microservicio de Libros - Puerto 3002
// Responsabilidad única: gestionar libros. Tiene su propia tabla (libros.json).

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3002;
const DATA_FILE = path.join(__dirname, 'libros.json');

app.use(cors());
app.use(express.json());

// Leer la tabla de libros
function leerLibros() {
  const datos = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(datos);
}

// Guardar la tabla de libros
function guardarLibros(libros) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(libros, null, 2));
}

// GET /libros - Consultar todos los libros
app.get('/libros', (req, res) => {
  const libros = leerLibros();
  res.json(libros);
});

// GET /libros/:id - Consultar un libro por ID (lo usa Préstamos para validar disponibilidad)
app.get('/libros/:id', (req, res) => {
  const libros = leerLibros();
  const libro = libros.find(l => l.id === parseInt(req.params.id));
  if (!libro) {
    return res.status(404).json({ error: 'Libro no encontrado' });
  }
  res.json(libro);
});

// POST /libros - Registrar un nuevo libro, siempre nace disponible
app.post('/libros', (req, res) => {
  const { titulo, autor, isbn } = req.body;
  if (!titulo || !autor) {
    return res.status(400).json({ error: 'Título y autor son obligatorios' });
  }
  const libros = leerLibros();
  const nuevoLibro = {
    id: libros.length > 0 ? libros[libros.length - 1].id + 1 : 1,
    titulo,
    autor,
    isbn: isbn || 'Sin ISBN',
    disponible: true // Todo libro nuevo está disponible para préstamo
  };
  libros.push(nuevoLibro);
  guardarLibros(libros);
  res.status(201).json(nuevoLibro);
});

// PUT /libros/:id/prestar - Marcar libro como no disponible (lo llama Préstamos)
app.put('/libros/:id/prestar', (req, res) => {
  const libros = leerLibros();
  const libro = libros.find(l => l.id === parseInt(req.params.id));
  if (!libro) {
    return res.status(404).json({ error: 'Libro no encontrado' });
  }
  libro.disponible = false;
  guardarLibros(libros);
  res.json(libro);
});

app.listen(PORT, () => {
  console.log(`Microservicio Libros corriendo en http://localhost:${PORT}`);
});