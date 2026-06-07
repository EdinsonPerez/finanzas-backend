const express = require('express');
const router = express.Router();
const db = require('../db');
const authMiddleware = require('../middleware/auth');


// ✅ GET Movimientos
router.get('/', authMiddleware, (req, res) => {
  const { from, to, search, order, sort } = req.query;

  let query = `SELECT * FROM movimientos WHERE user_id = ?`;
  let params = [req.user.id];

  // ✅ filtro por fecha
  if (from && to) {
    query += ` AND fecha BETWEEN ? AND ?`;
    params.push(from, to);
  }

  // ✅ búsqueda por descripción
  if (search) {
    query += ` AND descripcion LIKE ?`;
    params.push(`%${search}%`);
  }

  // ✅ ordenamiento
  if (order && sort) {
    query += ` ORDER BY ${order} ${sort}`;
  }

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json(err);

    res.json(rows);
  });
});

router.get('/por-categoria', authMiddleware, (req, res) => {
  db.all(
    `SELECT c.nombre, SUM(m.monto) as total
     FROM movimientos m
     JOIN categorias c ON m.categoria_id = c.id
     WHERE m.user_id = ?
     GROUP BY c.nombre`,
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json(err);

      res.json(rows);
    }
  );
});


router.get('/resumen', authMiddleware, (req, res) => {
  db.all(
    `SELECT tipo, SUM(monto) as total 
     FROM movimientos 
     WHERE user_id = ? 
     GROUP BY tipo`,
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json(err);

      let ingresos = 0;
      let egresos = 0;

      rows.forEach((row) => {
        if (row.tipo === 'ingreso') ingresos = row.total;
        if (row.tipo === 'egreso') egresos = row.total;
      });

      res.json({
        ingresos,
        egresos,
        saldo: ingresos - egresos,
      });
    }
  );
});


router.get('/top-gasto', authMiddleware, (req, res) => {
  db.get(
    `SELECT * FROM movimientos
     WHERE user_id = ? AND tipo = 'egreso'
     ORDER BY monto DESC
     LIMIT 1`,
    [req.user.id],
    (err, row) => {
      if (err) return res.status(500).json(err);

      res.json(row || {});
    }
  );
});


router.get('/resumen-mensual', authMiddleware, (req, res) => {
  db.all(
    `SELECT 
       strftime('%Y-%m', fecha) as mes,
       SUM(CASE WHEN tipo = 'ingreso' THEN monto ELSE 0 END) as ingresos,
       SUM(CASE WHEN tipo = 'egreso' THEN monto ELSE 0 END) as egresos
     FROM movimientos
     WHERE user_id = ?
     GROUP BY mes
     ORDER BY mes DESC`,
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json(err);

      res.json(rows);
    }
  );
});


router.get('/stats', authMiddleware, (req, res) => {
  db.get(
    `SELECT COUNT(*) as total FROM movimientos WHERE user_id = ?`,
    [req.user.id],
    (err, row) => {
      if (err) return res.status(500).json(err);
    res.json(row);
    }
  );
});


router.get('/:id', authMiddleware, (req, res) => {
  const { id } = req.params;

  db.get(
    `SELECT * FROM movimientos WHERE id = ? AND user_id = ?`,
    [id, req.user.id],
    (err, row) => {
      if (err) return res.status(500).json(err);
      if (!row) return res.status(404).json({ error: 'Movimiento no encontrado' });

      res.json(row);
    }
  );
});


// ✅ POST Movimiento
router.post('/', authMiddleware, (req, res) => {
  const { tipo, monto, descripcion, categoria_id } = req.body;

  db.run(
    `INSERT INTO movimientos (user_id, tipo, monto, descripcion, categoria_id, fecha) VALUES (?, ?, ?, ?)`,
    [req.user.id, tipo, monto, descripcion, categoria_id],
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

// DELETE Movimiento

router.delete('/:id', authMiddleware, (req, res) => {
  const { id } = req.params;

  db.run(
     `DELETE FROM movimientos WHERE id = ? AND user_id = ? `,
    [id, req.user.id],
    function (err) {
      if (err) return res.status(500).json(err);

      res.json({ message: 'Movimiento eliminado ✅' });
    }
  );
});


// PUT Movimientos

router.put('/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const { tipo, monto, descripcion } = req.body;

  if (!tipo || !monto || !descripcion) {
    return res.status(400).json({ error: 'Datos incompletos' });
  }

  db.run(
    `UPDATE movimientos 
     SET tipo = ?, monto = ?, descripcion = ? 
     WHERE id = ? AND user_id = ?`,
    [tipo, monto, descripcion, id, req.user.id],
    function (err) {
      if (err) {
        return res.status(500).json(err);
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Movimiento no encontrado' });
      }

      res.json({ message: 'Movimiento actualizado ✅' });
    }
  );
});

module.exports = router;