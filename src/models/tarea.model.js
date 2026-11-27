const db = require('../db/connection')

// SQLite guarda completada como 0/1; la API responde true/false
function aTarea(fila) {
  if (!fila) return null
  return { id: fila.id, titulo: fila.titulo, completada: fila.completada === 1 }
}

async function obtenerTodas() {
  return db.prepare('SELECT * FROM tareas ORDER BY id').all().map(aTarea)
}

async function obtenerPorId(id) {
  return aTarea(db.prepare('SELECT * FROM tareas WHERE id = ?').get(id))
}

async function crear({ titulo }) {
  const resultado = db.prepare('INSERT INTO tareas (titulo) VALUES (?)').run(titulo)
  return obtenerPorId(Number(resultado.lastInsertRowid))
}

async function actualizar(id, { titulo, completada }) {
  const actual = await obtenerPorId(id)
  if (!actual) return null

  const nuevoTitulo = titulo ?? actual.titulo
  const nuevaCompletada = completada ?? actual.completada

  db.prepare('UPDATE tareas SET titulo = ?, completada = ? WHERE id = ?')
    .run(nuevoTitulo, nuevaCompletada ? 1 : 0, id)
  return obtenerPorId(id)
}

async function eliminar(id) {
  const resultado = db.prepare('DELETE FROM tareas WHERE id = ?').run(id)
  return resultado.changes > 0
}

module.exports = { obtenerTodas, obtenerPorId, crear, actualizar, eliminar }
