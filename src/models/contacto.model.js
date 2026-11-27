const db = require('../db/connection')

// Convierte la fila de SQLite al objeto que responde la API
function aContacto(fila) {
  if (!fila) return null
  return {
    id: fila.id,
    nombre: fila.nombre,
    apellido: fila.apellido ?? '',
    telefono: fila.telefono,
    email: fila.email ?? '',
    ciudad: fila.ciudad ?? ''
  }
}

async function obtenerTodos() {
  return db.prepare('SELECT * FROM contactos ORDER BY id').all().map(aContacto)
}

async function obtenerPorId(id) {
  return aContacto(db.prepare('SELECT * FROM contactos WHERE id = ?').get(id))
}

async function crear({ nombre, apellido, telefono, email, ciudad }) {
  const resultado = db
    .prepare('INSERT INTO contactos (nombre, apellido, telefono, email, ciudad) VALUES (?, ?, ?, ?, ?)')
    .run(nombre, apellido, telefono, email, ciudad)
  return obtenerPorId(Number(resultado.lastInsertRowid))
}

async function actualizar(id, { nombre, apellido, telefono, email, ciudad }) {
  const resultado = db
    .prepare('UPDATE contactos SET nombre = ?, apellido = ?, telefono = ?, email = ?, ciudad = ? WHERE id = ?')
    .run(nombre, apellido, telefono, email, ciudad, id)
  if (resultado.changes === 0) return null
  return obtenerPorId(id)
}

async function eliminar(id) {
  const resultado = db.prepare('DELETE FROM contactos WHERE id = ?').run(id)
  return resultado.changes > 0
}

module.exports = { obtenerTodos, obtenerPorId, crear, actualizar, eliminar }
