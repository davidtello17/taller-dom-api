const Contacto = require('../models/contacto.model')

const CAMPOS = ['nombre', 'apellido', 'telefono', 'email', 'ciudad']

// Valida un contacto. Devuelve el mensaje de error o null si todo está bien.
function validar(datos) {
  for (const campo of CAMPOS) {
    if (datos[campo] !== undefined && typeof datos[campo] !== 'string') {
      return `El campo ${campo} debe ser texto`
    }
  }
  if (!datos.nombre?.trim()) return 'El campo nombre es obligatorio'
  if (!datos.telefono?.trim()) return 'El campo telefono es obligatorio'
  if (!/^\d{7,10}$/.test(datos.telefono.trim())) {
    return 'El telefono debe tener solo dígitos, entre 7 y 10'
  }
  if (datos.email?.trim() && !datos.email.includes('@')) {
    return 'El email debe contener @'
  }
  return null
}

// Deja solo los campos permitidos (si el cliente manda un id u otro campo, se ignora)
function limpiar(datos) {
  const limpio = {}
  for (const campo of CAMPOS) {
    limpio[campo] = (datos[campo] ?? '').trim()
  }
  return limpio
}

async function listar(req, res) {
  res.json(await Contacto.obtenerTodos())
}

async function obtener(req, res) {
  const contacto = await Contacto.obtenerPorId(Number(req.params.id))
  if (!contacto) return res.status(404).json({ error: 'Contacto no encontrado' })
  res.json(contacto)
}

async function crear(req, res) {
  const datos = req.body ?? {}
  const error = validar(datos)
  if (error) return res.status(400).json({ error })

  const nuevo = await Contacto.crear(limpiar(datos))
  res.status(201).json(nuevo)
}

async function actualizar(req, res) {
  const id = Number(req.params.id)
  if (!(await Contacto.obtenerPorId(id))) {
    return res.status(404).json({ error: 'Contacto no encontrado' })
  }

  const datos = req.body ?? {}
  const error = validar(datos)
  if (error) return res.status(400).json({ error })

  const actualizado = await Contacto.actualizar(id, limpiar(datos))
  res.json(actualizado)
}

async function eliminar(req, res) {
  const eliminado = await Contacto.eliminar(Number(req.params.id))
  if (!eliminado) return res.status(404).json({ error: 'Contacto no encontrado' })
  res.status(204).send()
}

module.exports = { listar, obtener, crear, actualizar, eliminar }
