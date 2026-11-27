// ===== Dependencias =====
const express = require('express')
const path = require('path')

const app = express()
const PORT = process.env.PORT ?? 3000

// Middleware para entender JSON en el body de las peticiones
app.use(express.json())

// Middleware CORS: permite que las páginas abiertas desde otro origen
// (Live Server en el puerto 5500, por ejemplo) puedan llamar a esta API
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.setHeader('Access-Control-Allow-Private-Network', 'true')
  if (req.method === 'OPTIONS') return res.sendStatus(204)
  next()
})

// Sirve las páginas del frontend (todo-list/ y contact-list/)
const raiz = path.join(__dirname, '..')
app.use('/todo-list', express.static(path.join(raiz, 'todo-list')))
app.use('/contact-list', express.static(path.join(raiz, 'contact-list')))

// ===== "Base de datos" en memoria =====
let tareas = [
  { id: 1, titulo: 'Aprender Express', completada: true },
  { id: 2, titulo: 'Crear una API REST', completada: false },
  { id: 3, titulo: 'Conectar la API con fetch', completada: false }
]
let siguienteIdTarea = 4

let contactos = [
  { id: 1, nombre: 'Ana', apellido: 'Gómez', telefono: '3001234567', email: 'ana@correo.com', ciudad: 'Cali' },
  { id: 2, nombre: 'Carlos', apellido: 'Rivas', telefono: '3157654321', email: 'carlos@correo.com', ciudad: 'Palmira' },
  { id: 3, nombre: 'Laura', apellido: 'Mina', telefono: '3209876543', email: '', ciudad: 'Cali' }
]
let siguienteIdContacto = 4

// ===== Bienvenida =====
app.get('/', (req, res) => {
  res.sendFile(path.join(raiz, 'index.html'))
})

// ===================================================
// TAREAS
// ===================================================

// Valida los datos de una tarea. Devuelve el mensaje de error o null si todo está bien.
function validarTarea({ titulo, completada }, esNueva) {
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

// GET: obtener todas las tareas
app.get('/tareas', (req, res) => {
  res.json(tareas)
})

// GET: obtener una tarea por id
app.get('/tareas/:id', (req, res) => {
  const tarea = tareas.find((t) => t.id === Number(req.params.id))
  if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada' })
  res.json(tarea)
})

// POST: crear una tarea
app.post('/tareas', (req, res) => {
  const { titulo } = req.body ?? {}
  const error = validarTarea({ titulo }, true)
  if (error) return res.status(400).json({ error })

  const nuevaTarea = { id: siguienteIdTarea++, titulo: titulo.trim(), completada: false }
  tareas.push(nuevaTarea)
  res.status(201).json(nuevaTarea)
})

// PUT: actualizar una tarea (título y/o completada)
app.put('/tareas/:id', (req, res) => {
  const tarea = tareas.find((t) => t.id === Number(req.params.id))
  if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada' })

  const { titulo, completada } = req.body ?? {}
  const error = validarTarea({ titulo, completada }, false)
  if (error) return res.status(400).json({ error })

  tarea.titulo = titulo?.trim() ?? tarea.titulo
  tarea.completada = completada ?? tarea.completada
  res.json(tarea)
})

// DELETE: eliminar una tarea
app.delete('/tareas/:id', (req, res) => {
  const indice = tareas.findIndex((t) => t.id === Number(req.params.id))
  if (indice === -1) return res.status(404).json({ error: 'Tarea no encontrada' })
  tareas.splice(indice, 1)
  res.status(204).send()
})

// ===================================================
// CONTACTOS
// ===================================================

const camposContacto = ['nombre', 'apellido', 'telefono', 'email', 'ciudad']

// Valida un contacto. Devuelve el mensaje de error o null si todo está bien.
function validarContacto(datos) {
  // Todos los campos que lleguen deben ser texto
  for (const campo of camposContacto) {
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

// Arma el contacto solo con los campos permitidos (el id del body se ignora)
function limpiarContacto(datos) {
  const limpio = {}
  for (const campo of camposContacto) {
    limpio[campo] = (datos[campo] ?? '').trim()
  }
  return limpio
}

// GET: obtener todos los contactos
app.get('/contactos', (req, res) => {
  res.json(contactos)
})

// GET: obtener un contacto por id
app.get('/contactos/:id', (req, res) => {
  const contacto = contactos.find((c) => c.id === Number(req.params.id))
  if (!contacto) return res.status(404).json({ error: 'Contacto no encontrado' })
  res.json(contacto)
})

// POST: crear un contacto
app.post('/contactos', (req, res) => {
  const datos = req.body ?? {}
  const error = validarContacto(datos)
  if (error) return res.status(400).json({ error })

  const nuevoContacto = { id: siguienteIdContacto++, ...limpiarContacto(datos) }
  contactos.push(nuevoContacto)
  res.status(201).json(nuevoContacto)
})

// PUT: actualizar un contacto (se envían todos sus datos)
app.put('/contactos/:id', (req, res) => {
  const contacto = contactos.find((c) => c.id === Number(req.params.id))
  if (!contacto) return res.status(404).json({ error: 'Contacto no encontrado' })

  const datos = req.body ?? {}
  const error = validarContacto(datos)
  if (error) return res.status(400).json({ error })

  Object.assign(contacto, limpiarContacto(datos))
  res.json(contacto)
})

// DELETE: eliminar un contacto
app.delete('/contactos/:id', (req, res) => {
  const indice = contactos.findIndex((c) => c.id === Number(req.params.id))
  if (indice === -1) return res.status(404).json({ error: 'Contacto no encontrado' })
  contactos.splice(indice, 1)
  res.status(204).send()
})

// Cualquier ruta que no exista → 404 en JSON (va de ÚLTIMA)
app.use((req, res) => {
  res.status(404).json({ error: `No existe la ruta ${req.method} ${req.originalUrl}` })
})

// ===== Iniciar servidor =====
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`)
  console.log(`Lista de tareas:    http://localhost:${PORT}/todo-list/`)
  console.log(`Lista de contactos: http://localhost:${PORT}/contact-list/`)
})
