const express = require('express')
const path = require('node:path')
const tareasRoutes = require('./routes/tareas.routes')
const contactosRoutes = require('./routes/contactos.routes')

const app = express()
const PORT = process.env.PORT ?? 3000
const raiz = path.join(__dirname, '..')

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

// Páginas del frontend que consumen la API
app.use('/todo-list', express.static(path.join(raiz, 'todo-list')))
app.use('/contact-list', express.static(path.join(raiz, 'contact-list')))
app.get('/', (req, res) => {
  res.sendFile(path.join(raiz, 'index.html'))
})

// Rutas de la API
app.use('/tareas', tareasRoutes)
app.use('/contactos', contactosRoutes)

// Cualquier ruta que no exista → 404 en JSON
app.use((req, res) => {
  res.status(404).json({ error: `No existe la ruta ${req.method} ${req.originalUrl}` })
})

// Errores: JSON mal escrito → 400; cualquier otro → 500. Siempre en JSON.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El JSON enviado no es válido' })
  }
  console.error(err)
  res.status(500).json({ error: 'Error interno del servidor' })
})

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`)
  console.log(`Lista de tareas:    http://localhost:${PORT}/todo-list/`)
  console.log(`Lista de contactos: http://localhost:${PORT}/contact-list/`)
})
