// Importar las dependencias
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

// Configuración del servidor
const app = express();
const PORT = 3000;

// Permitir la recepción de datos JSON
app.use(express.json());

// Servir los archivos del frontend
app.use(express.static(path.join(__dirname, 'public')));

// Conexión a la base de datos SQLite
const db = new sqlite3.Database(
    path.join(__dirname, 'usuarios.db'),
    (error) => {
        if (error) {
            console.error('Error al conectar con SQLite:', error.message);
        } else {
            console.log('Conexión exitosa a SQLite');
        }
    }
);

// Crear la tabla de usuarios
db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        correo TEXT NOT NULL UNIQUE,
        edad INTEGER NOT NULL CHECK (edad > 0 AND edad <= 120),
        password TEXT NOT NULL,
        fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`, (error) => {
    if (error) {
        console.error('Error al crear la tabla:', error.message);
        return;
    }

    // Iniciar el servidor después de preparar la base de datos
    app.listen(PORT, '127.0.0.1', () => {
        console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
    });
});

// Endpoint para verificar el funcionamiento de la API
app.get('/api/mensaje', (req, res) => {
    res.json({
        mensaje: 'API de registro de usuarios funcionando'
    });
});

// Endpoint para registrar usuarios
app.post('/api/usuarios', async (req, res) => {

    const { nombre, correo, edad, password } = req.body || {};

    // Validar los campos obligatorios
    if (
        typeof nombre !== 'string' ||
        typeof correo !== 'string' ||
        typeof password !== 'string' ||
        !nombre.trim() ||
        !correo.trim() ||
        !password ||
        edad === undefined ||
        edad === null ||
        edad === ''
    ) {
        return res.status(400).json({
            mensaje: 'Todos los campos son obligatorios'
        });
    }

    // Validar la edad
    const edadNumero = Number(edad);

    if (
        !Number.isInteger(edadNumero) ||
        edadNumero < 1 ||
        edadNumero > 120
    ) {
        return res.status(400).json({
            mensaje: 'Ingrese una edad válida'
        });
    }

    try {

        // Proteger la contraseña mediante hashing
        const passwordCifrado = await bcrypt.hash(password, 10);

        // Insertar el usuario en SQLite
        const consulta = `
            INSERT INTO usuarios (nombre, correo, edad, password)
            VALUES (?, ?, ?, ?)
        `;

        db.run(
            consulta,
            [
                nombre.trim(),
                correo.trim().toLowerCase(),
                edadNumero,
                passwordCifrado
            ],
            function (error) {

                if (error) {

                    if (error.message.includes('UNIQUE')) {
                        return res.status(409).json({
                            mensaje: 'El correo ya está registrado'
                        });
                    }

                    return res.status(500).json({
                        mensaje: 'Error al registrar usuario'
                    });
                }

                res.status(201).json({
                    mensaje: 'Usuario registrado correctamente',
                    usuario: {
                        id: this.lastID,
                        nombre: nombre.trim(),
                        correo: correo.trim().toLowerCase(),
                        edad: edadNumero
                    }
                });
            }
        );

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error interno del servidor'
        });
    }
});

// Endpoint para listar los usuarios registrados
app.get('/api/usuarios', (req, res) => {

    const consulta = `
        SELECT id, nombre, correo, edad, fecha_registro
        FROM usuarios
        ORDER BY id ASC
    `;

    db.all(consulta, [], (error, filas) => {

        if (error) {
            return res.status(500).json({
                mensaje: 'Error al consultar usuarios'
            });
        }

        res.json(filas);
    });
});