// Datos en memoria: se pierden al reiniciar el servidor.
let contactos = [
  { id: 1, nombre: 'Ana', apellido: 'Gómez', telefono: '3001234567', email: 'ana@correo.com', ciudad: 'Cali' },
  { id: 2, nombre: 'Carlos', apellido: 'Rivas', telefono: '3157654321', email: 'carlos@correo.com', ciudad: 'Palmira' },
  { id: 3, nombre: 'Laura', apellido: 'Mina', telefono: '3209876543', email: '', ciudad: 'Cali' }
]
let siguienteId = 4

async function obtenerTodos() {
  return contactos
}

async function obtenerPorId(id) {
  return contactos.find((c) => c.id === id) ?? null
}

async function crear(datos) {
  const nuevo = { id: siguienteId++, ...datos }
  contactos.push(nuevo)
  return nuevo
}

async function actualizar(id, datos) {
  const contacto = await obtenerPorId(id)
  if (!contacto) return null
  Object.assign(contacto, datos)
  return contacto
}

async function eliminar(id) {
  const indice = contactos.findIndex((c) => c.id === id)
  if (indice === -1) return false
  contactos.splice(indice, 1)
  return true
}

module.exports = { obtenerTodos, obtenerPorId, crear, actualizar, eliminar }
