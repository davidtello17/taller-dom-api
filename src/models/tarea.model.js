// Datos en memoria: se pierden al reiniciar el servidor.
let tareas = [
  { id: 1, titulo: 'Aprender Express', completada: true },
  { id: 2, titulo: 'Crear una API REST', completada: false },
  { id: 3, titulo: 'Conectar la API con fetch', completada: false }
]
let siguienteId = 4

// Las funciones son async para que el controlador no cambie al conectar la BD
async function obtenerTodas() {
  return tareas
}

async function obtenerPorId(id) {
  return tareas.find((t) => t.id === id) ?? null
}

async function crear({ titulo }) {
  const nueva = { id: siguienteId++, titulo, completada: false }
  tareas.push(nueva)
  return nueva
}

async function actualizar(id, { titulo, completada }) {
  const tarea = await obtenerPorId(id)
  if (!tarea) return null
  tarea.titulo = titulo ?? tarea.titulo
  tarea.completada = completada ?? tarea.completada
  return tarea
}

async function eliminar(id) {
  const indice = tareas.findIndex((t) => t.id === id)
  if (indice === -1) return false
  tareas.splice(indice, 1)
  return true
}

module.exports = { obtenerTodas, obtenerPorId, crear, actualizar, eliminar }
