const fs = require('node:fs')
const path = require('node:path')
const { DatabaseSync } = require('node:sqlite')

// La BD vive en <raíz del proyecto>/data/app.db (no se sube a GitHub)
const carpetaDatos = path.join(__dirname, '..', '..', 'data')
fs.mkdirSync(carpetaDatos, { recursive: true })

const db = new DatabaseSync(path.join(carpetaDatos, 'app.db'))

// ¿La tabla ya existía antes de este arranque?
function existeTabla(nombre) {
  return db
    .prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?")
    .get(nombre) !== undefined
}

const existiaTareas = existeTabla('tareas')
const existiaContactos = existeTabla('contactos')

// Crear las tablas (si no existen) leyendo schema.sql
db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'))

// Datos iniciales: SOLO cuando la tabla se acaba de crear
if (!existiaTareas) {
  const insertar = db.prepare('INSERT INTO tareas (titulo, completada) VALUES (?, ?)')
  insertar.run('Aprender Express', 1)
  insertar.run('Crear una API REST', 0)
  insertar.run('Conectar una base de datos', 0)
}

if (!existiaContactos) {
  const insertar = db.prepare(
    'INSERT INTO contactos (nombre, apellido, telefono, email, ciudad) VALUES (?, ?, ?, ?, ?)'
  )
  insertar.run('Ana', 'Gómez', '3001234567', 'ana@correo.com', 'Cali')
  insertar.run('Carlos', 'Rivas', '3157654321', 'carlos@correo.com', 'Palmira')
  insertar.run('Laura', 'Mina', '3209876543', '', 'Cali')
}

module.exports = db
