const Tarea = require('../models/tarea.model')

// Valida los datos de una tarea. Devuelve el mensaje de error o null si todo está bien.
function validar({ titulo, completada }, esNueva) {
  if (esNueva || titulo !== undefined) {
    if (typeof titulo !== 'string' || !titulo.trim()) {
      return 'El título es obligatorio y debe ser texto'
    }
  }
  if (completada !== undefined && typeof completada !== 'boolean') {
    return 'completada debe ser true o false'
  }
  return null
}

async function listar(req, res) {
  res.json(await Tarea.obtenerTodas())
}

async function obtener(req, res) {
  const tarea = await Tarea.obtenerPorId(Number(req.params.id))
  if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada' })
  res.json(tarea)
}

async function crear(req, res) {
  const { titulo } = req.body ?? {}
  const error = validar({ titulo }, true)
  if (error) return res.status(400).json({ error })

  const nueva = await Tarea.crear({ titulo: titulo.trim() })
  res.status(201).json(nueva)
}

async function actualizar(req, res) {
  const id = Number(req.params.id)
  if (!(await Tarea.obtenerPorId(id))) {
    return res.status(404).json({ error: 'Tarea no encontrada' })
  }

  const { titulo, completada } = req.body ?? {}
  const error = validar({ titulo, completada }, false)
  if (error) return res.status(400).json({ error })

  const actualizada = await Tarea.actualizar(id, { titulo: titulo?.trim(), completada })
  res.json(actualizada)
}

async function eliminar(req, res) {
  const eliminada = await Tarea.eliminar(Number(req.params.id))
  if (!eliminada) return res.status(404).json({ error: 'Tarea no encontrada' })
  res.status(204).send()
}

module.exports = { listar, obtener, crear, actualizar, eliminar }
