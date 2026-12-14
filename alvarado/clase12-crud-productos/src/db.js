const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const archivo = path.join(__dirname, '..', 'datos.db');
const db = new sqlite3.Database(archivo);
db.serialize(() => {
    db.run(`
CREATE TABLE IF NOT EXISTS productos (
id INTEGER PRIMARY KEY AUTOINCREMENT,
nombre TEXT NOT NULL,
descripcion TEXT,
precio REAL NOT NULL CHECK (precio >= 0),
creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
)
`);
});
module.exports = db;
