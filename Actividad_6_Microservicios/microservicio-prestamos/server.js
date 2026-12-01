// Microservicio de Préstamos - Puerto 3003
// Responsabilidad única: gestionar préstamos. Tiene su propia tabla (prestamos.json).
// COMUNICACIÓN ENTRE SERVICIOS: antes de registrar, valida contra Usuarios y Libros.

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3003;
const DATA_FILE = path.join(__dirname, 'prestamos.json');

// URLs de los otros microservicios
const URL_USUARIOS = 'http://localhost:3001';
const URL_LIBROS = 'http://localhost:3002';

app.use(cors());
app.use(express.json());

// Leer la tabla de préstamos
function leerPrestamos() {
  const datos = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(datos);
}

// Guardar la tabla de préstamos
function guardarPrestamos(prestamos) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(prestamos, null, 2));
}

// GET /prestamos - Consultar historial de préstamos
app.get('/prestamos', (req, res) => {
  const prestamos = leerPrestamos();
  res.json(prestamos);
});

// POST /prestamos - Registrar un préstamo con validación entre servicios
app.post('/prestamos', async (req, res) => {
  const { usuarioId, libroId, fechaPrestamo, fechaDevolucion } = req.body;

  if (!usuarioId || !libroId) {
    return res.status(400).json({ error: 'usuarioId y libroId son obligatorios' });
  }

  try {
    // 1. VALIDACIÓN 1: ¿El usuario existe? Consulta al Microservicio de Usuarios
    const respUsuario = await fetch(`${URL_USUARIOS}/usuarios/${usuarioId}`);
    if (!respUsuario.ok) {
      return res.status(400).json({ error: `El usuario con ID ${usuarioId} no existe` });
    }
    const usuario = await respUsuario.json();

    // 2. VALIDACIÓN 2: ¿El libro existe y está disponible? Consulta al Microservicio de Libros
    const respLibro = await fetch(`${URL_LIBROS}/libros/${libroId}`);
    if (!respLibro.ok) {
      return res.status(400).json({ error: `El libro con ID ${libroId} no existe` });
    }
    const libro = await respLibro.json();
    if (!libro.disponible) {
      return res.status(400).json({ error: `El libro "${libro.titulo}" no está disponible` });
    }

    // 3. Si pasa las 2 validaciones, se registra el préstamo
    const prestamos = leerPrestamos();
    const nuevoPrestamo = {
      id: prestamos.length > 0 ? prestamos[prestamos.length - 1].id + 1 : 1,
      usuarioId: parseInt(usuarioId),
      usuarioNombre: usuario.nombre, // Se guarda el nombre para el historial
      libroId: parseInt(libroId),
      libroTitulo: libro.titulo, // Se guarda el título para el historial
      fechaPrestamo: fechaPrestamo || new Date().toISOString().split('T')[0],
      fechaDevolucion: fechaDevolucion || 'Sin fecha',
      estado: 'Activo'
    };
    prestamos.push(nuevoPrestamo);
    guardarPrestamos(prestamos);

    // 4. Actualizar el libro a no disponible en el Microservicio de Libros
    await fetch(`${URL_LIBROS}/libros/${libroId}/prestar`, { method: 'PUT' });

    res.status(201).json(nuevoPrestamo);

  } catch (error) {
    // Si un microservicio está apagado, el error se captura aquí
    console.error(error);
    res.status(500).json({ error: 'Error al comunicarse con Usuarios o Libros. Verifica que los 3 servicios estén corriendo.' });
  }
});

app.listen(PORT, () => {
  console.log(`Microservicio Préstamos corriendo en http://localhost:${PORT}`);
});