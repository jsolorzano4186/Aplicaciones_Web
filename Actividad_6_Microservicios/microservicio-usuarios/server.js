// Microservicio de Usuarios - Puerto 3001
// Responsabilidad única: gestionar usuarios. Tiene su propia tabla (usuarios.json).

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;
const DATA_FILE = path.join(__dirname, 'usuarios.json');

// Middleware: permite JSON y peticiones desde el frontend (CORS)
app.use(cors());
app.use(express.json());

// Función para leer la tabla de usuarios desde el archivo JSON
function leerUsuarios() {
  const datos = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(datos);
}

// Función para guardar la tabla de usuarios
function guardarUsuarios(usuarios) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(usuarios, null, 2));
}

// GET /usuarios - Consultar todos los usuarios registrados
app.get('/usuarios', (req, res) => {
  const usuarios = leerUsuarios();
  res.json(usuarios);
});

// GET /usuarios/:id - Consultar un usuario por ID (lo usa Préstamos para validar)
app.get('/usuarios/:id', (req, res) => {
  const usuarios = leerUsuarios();
  const usuario = usuarios.find(u => u.id === parseInt(req.params.id));
  if (!usuario) {
    return res.status(404).json({ error: 'Usuario no encontrado' });
  }
  res.json(usuario);
});

// POST /usuarios - Registrar un nuevo usuario
app.post('/usuarios', (req, res) => {
  const { nombre, correo, carrera } = req.body;
  // Validación básica: nombre y correo son obligatorios
  if (!nombre || !correo) {
    return res.status(400).json({ error: 'Nombre y correo son obligatorios' });
  }
  const usuarios = leerUsuarios();
  const nuevoUsuario = {
    id: usuarios.length > 0 ? usuarios[usuarios.length - 1].id + 1 : 1,
    nombre,
    correo,
    carrera: carrera || 'No especificada'
  };
  usuarios.push(nuevoUsuario);
  guardarUsuarios(usuarios);
  res.status(201).json(nuevoUsuario);
});

// Inicio del microservicio
app.listen(PORT, () => {
  console.log(`Microservicio Usuarios corriendo en http://localhost:${PORT}`);
});