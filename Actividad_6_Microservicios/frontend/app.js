// Frontend - Consume las APIs REST de los 3 microservicios

const API_USUARIOS = 'http://localhost:3001';
const API_LIBROS = 'http://localhost:3002';
const API_PRESTAMOS = 'http://localhost:3003';

// --- USUARIOS ---
// Registrar usuario: POST a Usuarios
document.getElementById('formUsuario').addEventListener('submit', async (e) => {
  e.preventDefault();
  const datos = {
    nombre: document.getElementById('nombreUsuario').value,
    correo: document.getElementById('correoUsuario').value,
    carrera: document.getElementById('carreraUsuario').value
  };
  await fetch(`${API_USUARIOS}/usuarios`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos)
  });
  e.target.reset();
  cargarUsuarios();
});

// Consultar usuarios: GET a Usuarios
async function cargarUsuarios() {
  const res = await fetch(`${API_USUARIOS}/usuarios`);
  const usuarios = await res.json();
  document.getElementById('tablaUsuarios').innerHTML = usuarios.map(u =>
    `<tr><td>${u.id}</td><td>${u.nombre}</td><td>${u.correo}</td><td>${u.carrera}</td></tr>`
  ).join('');
}

// --- LIBROS ---
// Registrar libro: POST a Libros
document.getElementById('formLibro').addEventListener('submit', async (e) => {
  e.preventDefault();
  const datos = {
    titulo: document.getElementById('tituloLibro').value,
    autor: document.getElementById('autorLibro').value,
    isbn: document.getElementById('isbnLibro').value
  };
  await fetch(`${API_LIBROS}/libros`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos)
  });
  e.target.reset();
  cargarLibros();
});

// Consultar libros: GET a Libros
async function cargarLibros() {
  const res = await fetch(`${API_LIBROS}/libros`);
  const libros = await res.json();
  document.getElementById('tablaLibros').innerHTML = libros.map(l =>
    `<tr><td>${l.id}</td><td>${l.titulo}</td><td>${l.autor}</td><td>${l.isbn}</td><td>${l.disponible ? 'Sí' : 'No'}</td></tr>`
  ).join('');
}

// --- PRÉSTAMOS ---
// Registrar préstamo: POST a Préstamos (este servicio valida contra Usuarios y Libros)
document.getElementById('formPrestamo').addEventListener('submit', async (e) => {
  e.preventDefault();
  const datos = {
    usuarioId: document.getElementById('prestamoUsuarioId').value,
    libroId: document.getElementById('prestamoLibroId').value,
    fechaPrestamo: document.getElementById('fechaPrestamo').value,
    fechaDevolucion: document.getElementById('fechaDevolucion').value
  };
  const res = await fetch(`${API_PRESTAMOS}/prestamos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos)
  });
  const resultado = await res.json();
  // Mostrar mensaje de éxito o error de validación
  document.getElementById('mensajePrestamo').textContent = res.ok
    ? `Préstamo registrado: ${resultado.usuarioNombre} - ${resultado.libroTitulo}`
    : `Error: ${resultado.error}`;
  if (res.ok) { e.target.reset(); cargarLibros(); cargarPrestamos(); }
});

// Consultar historial: GET a Préstamos
async function cargarPrestamos() {
  const res = await fetch(`${API_PRESTAMOS}/prestamos`);
  const prestamos = await res.json();
  document.getElementById('tablaPrestamos').innerHTML = prestamos.map(p =>
    `<tr><td>${p.id}</td><td>${p.usuarioNombre} (ID ${p.usuarioId})</td><td>${p.libroTitulo} (ID ${p.libroId})</td><td>${p.fechaPrestamo}</td><td>${p.fechaDevolucion}</td><td>${p.estado}</td></tr>`
  ).join('');
}

// Cargar datos al abrir la página
cargarUsuarios();
cargarLibros();
cargarPrestamos();