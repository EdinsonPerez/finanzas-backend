const express = require('express');
const router = express.Router();
const db = require('../db');
const authMiddleware = require('../middleware/auth');


// ✅ GET Movimientos
router.get('/', authMiddleware, (req, res) => {
  db.all(
    `SELECT * FROM movimientos WHERE user_id = ?`,
    [req.user.id],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json(rows);
    }
  );
});


// ✅ POST Movimiento
router.post('/', authMiddleware, (req, res) => {
  const { tipo, monto, descripcion } = req.body;

  db.run(
    `INSERT INTO movimientos (user_id, tipo, monto, descripcion) VALUES (?, ?, ?, ?)`,
    [req.user.id, tipo, monto, descripcion],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json({
        message: 'Movimiento creado ✅',
        id: this.lastID,
      });
    }
  );
});
module.exports = router;