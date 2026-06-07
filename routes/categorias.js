const express = require('express');
const router = express.Router();
const db = require('../db');
const authMiddleware = require('../middleware/auth');

// crear categoría
router.post('/', authMiddleware, (req, res) => {
  const { nombre } = req.body;

  db.run(
    `INSERT INTO categorias (nombre, user_id) VALUES (?, ?)`,
    [nombre, req.user.id],
    function (err) {
      if (err) return res.status(500).json(err);

      res.json({ id: this.lastID, nombre });
    }
  );
});

// listar categorías
router.get('/', authMiddleware, (req, res) => {
  db.all(
    `SELECT * FROM categorias WHERE user_id = ?`,
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json(err);

      res.json(rows);
    }
  );
});

module.exports = router;