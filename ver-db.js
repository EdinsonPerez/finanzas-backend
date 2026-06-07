const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./database.sqlite');

// ver tablas
db.all("SELECT name FROM sqlite_master WHERE type='table';", [], (err, tables) => {
  console.log("📊 TABLAS:", tables);
});

// ver movimientos
db.all("SELECT * FROM movimientos", [], (err, rows) => {
  if (err) return console.error(err);

  console.log("💸 MOVIMIENTOS:", rows);
});