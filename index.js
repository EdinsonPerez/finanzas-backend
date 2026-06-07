const express = require('express');
const cors = require('cors');

const app = express(); 

// Middlewares
app.use(cors()); 
app.use(express.json());

// DB
const db = require('./db');

// RUTAS
const authRoutes = require('./routes/auth');
app.use('/auth', authRoutes);

const movimientosRoutes = require('./routes/movimientos');
app.use('/movimientos', movimientosRoutes);

const categoriasRoutes = require('./routes/categorias');
app.use('/categorias', categoriasRoutes);

// TABLA USERS
db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT,
    password TEXT
  )
`);

// TABLA MOVIMIENTOS
db.run(`
  CREATE TABLE IF NOT EXISTS movimientos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    tipo TEXT,
    monto REAL,
    descripcion TEXT,
    fecha TEXT
  )
`);

// TEST
app.get('/', (req, res) => {
  res.send('Backend funcionando 🚀');
});

// SERVER
app.listen(3000, () => {
  console.log('Servidor en http://localhost:3000');
});