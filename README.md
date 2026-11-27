# Taller DOM + API con Node.js, Express y Base de datos

**Desarrollo de Aplicaciones Web I · Grupo 611 · UNIAJC · 2026-2**
**Autor:** Juan David Tello Yesquén

API REST de **tareas** y **contactos** hecha con **Node.js + Express**, organizada en **rutas, controladores y modelos**, con los datos guardados en **SQLite** para que no se pierdan al reiniciar el servidor. En el mismo repositorio están las dos páginas del frontend (**To Do List** y **Contact List**), que consumen la API con `fetch`.

---

## Estructura

```
taller-dom-api/
├── package.json             → dependencias y scripts (start, dev, test, sql)
├── api.http                 → pruebas de la API (REST Client)
├── src/
│   ├── server.js            → crea la app, middlewares, monta las rutas
│   ├── routes/              → verbo + URL → función del controlador
│   │   ├── tareas.routes.js
│   │   └── contactos.routes.js
│   ├── controllers/         → leen req, validan y responden
│   │   ├── tareas.controller.js
│   │   └── contactos.controller.js
│   ├── models/              → único lugar que toca los datos (SQL)
│   │   ├── tarea.model.js
│   │   └── contacto.model.js
│   └── db/
│       ├── schema.sql       → CREATE TABLE de tareas y contactos
│       └── connection.js    → abre data/app.db y crea las tablas
├── todo-list/               → frontend To Do List (HTML, CSS, JS + fetch)
├── contact-list/            → frontend Contact List (HTML, CSS, JS + fetch)
├── docs/
│   ├── sql/practica.sql     → práctica de SQL (onboarding)
│   ├── modelo-datos.md      → diseño de las tablas
│   └── respuestas.md        → preguntas de la Parte 1
└── tests/                   → pruebas automáticas del docente
```

```
Petición ──► Ruta ──► Controlador ──► Modelo ──► SQLite (data/app.db)
             (URL)    (valida, elige    (SQL)
                       el código)
```

---

## Cómo ejecutarlo

Requisito: **Node.js 22.13 o superior** (`node -v`), porque se usa el módulo `node:sqlite`.

```bash
npm install      # instala Express y nodemon
npm start        # inicia la API en http://localhost:3000
npm run dev      # igual, pero se reinicia al guardar cambios (nodemon)
npm test         # pruebas automáticas (detén antes npm run dev)
npm run sql      # ejecuta docs/sql/practica.sql en el playground
```

Con el servidor encendido:

| URL | Qué muestra |
| --- | --- |
| http://localhost:3000/tareas | Tareas en JSON |
| http://localhost:3000/contactos | Contactos en JSON |
| http://localhost:3000/todo-list/ | To Do List conectada a la API |
| http://localhost:3000/contact-list/ | Contact List conectada a la API |

La primera vez se crea `data/app.db` con datos de ejemplo. Para empezar con la base de datos limpia, se detiene el servidor y se borra la carpeta `data/`.

---

## Endpoints

### Tareas: `{ id, titulo, completada }`

| Método | Ruta | Qué hace | OK | Errores |
| --- | --- | --- | --- | --- |
| GET | `/tareas` | Lista todas las tareas | 200 | — |
| GET | `/tareas/:id` | Devuelve una tarea | 200 | 404 |
| POST | `/tareas` | Crea una tarea (`titulo` obligatorio, texto) | 201 | 400 |
| PUT | `/tareas/:id` | Actualiza `titulo` y/o `completada` (booleano) | 200 | 400 / 404 |
| DELETE | `/tareas/:id` | Elimina una tarea | 204 | 404 |

### Contactos: `{ id, nombre, apellido, telefono, email, ciudad }`

| Método | Ruta | Qué hace | OK | Errores |
| --- | --- | --- | --- | --- |
| GET | `/contactos` | Lista todos los contactos | 200 | — |
| GET | `/contactos/:id` | Devuelve un contacto | 200 | 404 |
| POST | `/contactos` | Crea un contacto | 201 | 400 |
| PUT | `/contactos/:id` | Actualiza los datos del contacto | 200 | 400 / 404 |
| DELETE | `/contactos/:id` | Elimina un contacto | 204 | 404 |

**Validaciones de contactos:** `nombre` y `telefono` son obligatorios; `telefono` debe tener solo dígitos, entre 7 y 10; `email` es opcional pero, si viene, debe tener `@`; todos los campos deben ser texto. El `id` lo genera la base de datos: si el cliente lo envía, se ignora.

**Otros casos:** una ruta que no existe responde `404` en JSON, un JSON mal escrito responde `400` y un `POST` sin body responde `400` (nunca `500`). Todos los errores tienen la forma `{ "error": "mensaje" }`.

### Probar

- **`api.http`**: con la extensión *REST Client* de VS Code, clic en *Send Request* sobre cada bloque. Tiene casos de éxito y de error para todos los endpoints.
- **`npm test`**: corre las pruebas automáticas (27 pruebas, todas en verde).

---

## Base de datos (SQLite)

- **Onboarding (Parte A):** `docs/sql/practica.sql` con los ejercicios de contactos resueltos y `docs/modelo-datos.md` con el diseño de las tablas.
- **Integración (Parte B, bonus):** los modelos usan `node:sqlite`. Rutas y controladores no cambiaron al pasar del arreglo en memoria a la base de datos; solo se reescribieron los modelos.
- Todas las consultas usan `?` (`db.prepare('... WHERE id = ?').run(id)`) para evitar **inyección SQL**.
- `data/app.db` no se sube a GitHub (está en `.gitignore`), igual que `node_modules/`.

---

## Frontend

Las páginas `todo-list/` y `contact-list/` usan `fetch` con `async/await` para llamar a la API (`GET`, `POST`, `PUT`, `DELETE`). Arriba muestran el estado de la conexión:

- 🟢 **Conectado a la API (Node.js + Express)**
- 🟡 **API apagada: guardando en el navegador (localStorage)**: si el servidor no está encendido (por ejemplo en GitHub Pages), las páginas siguen funcionando con `localStorage`.

---

## Aprendizajes

**Qué aprendí**

- Una **API REST** organiza los datos como recursos (`/tareas`, `/contactos`) y cada operación del CRUD es un método HTTP: crear = `POST`, leer = `GET`, actualizar = `PUT`, eliminar = `DELETE`.
- Los **códigos de estado** comunican el resultado: `201` al crear, `204` al eliminar (sin cuerpo), `400` cuando el cliente manda datos inválidos y `404` cuando el recurso no existe. Un `500` significa que falló mi código, nunca debería salir por datos mal enviados.
- **Separar en rutas, controladores y modelos** sirve de verdad: al conectar SQLite solo cambié los modelos, y los controladores siguieron igual.
- **SQL básico:** `CREATE TABLE`, `INSERT`, `SELECT` con `WHERE` y `ORDER BY`, `UPDATE` y `DELETE` (siempre con `WHERE`), `COUNT(*)`, y que `NOT NULL` protege los datos.
- **Inyección SQL:** nunca pegar en el SQL texto que viene del usuario; siempre usar `?`.
- `??` no es lo mismo que `||`: con `||` nunca se podría desmarcar una tarea enviando `completada: false`.

**Qué se me dificultó y cómo lo resolví**

- **Node no estaba instalado** en mi computador (`node: command not found`). Lo instalé (versión LTS) y tuve que cerrar y abrir Git Bash para que reconociera el comando.
- **La terminal "se quedaba pegada"** con `npm run dev`. Aprendí que el servidor ocupa esa terminal mientras está encendido y que se detiene con `Ctrl + C`.
- **Git y las ramas:** hice `git checkout main` antes de aceptar el pull request y Git intentó borrar carpetas que `main` todavía no tenía (y OneDrive las tenía bloqueadas). Entendí el orden correcto: `push` → pull request y merge → `checkout main` → `pull`.
- **Express 5:** si la petición no trae JSON, `req.body` es `undefined` y desestructurarlo tumba la ruta. Se resolvió con `req.body ?? {}`.
- **`req.params.id` llega como texto:** hay que convertirlo con `Number()`. Con `parseInt`, `DELETE /tareas/1abc` habría borrado la tarea 1.
- **SQLite no tiene booleanos:** `completada` se guarda como `0`/`1` y el modelo la convierte a `true`/`false` antes de responder.

---

## Uso de IA

**Herramienta:** Claude (Anthropic), como asistente durante todo el taller.

**Para qué la usé**

- Entender los conceptos: qué es una API REST, cómo funcionan `fetch`, `async/await`, los middlewares de Express y SQL.
- Generar código: la estructura de rutas, controladores y modelos, las validaciones, el `api.http`, la conexión con SQLite y la integración de las páginas con `fetch`.
- Resolver errores de Git y de la terminal (Node no instalado, carpetas bloqueadas por OneDrive, pull requests).
- Redactar este README.

**Ejemplos de lo que le pedí**

- *"Analiza la tarea del Teams y el README del repo guía, y terminémosla"*: me explicó qué faltaba (rutas sin `/api`, controladores y modelos, `api.http`, onboarding de BD) y me propuso los cambios.
- *"Mira, en la página de GitHub solo me sale HTML 100%"*: me pidió revisar con `git ls-files` si los archivos estaban subidos antes de asumir que faltaba algo.
- *"Se quedó pegada la terminal o no hace nada"*: me explicó que el servidor estaba funcionando y que se detiene con `Ctrl + C`.

**Qué corregí o verifiqué**

- Corrí `npm test` y verifiqué que las **27 pruebas** pasan, y ejecuté los bloques de `api.http` comparando cada código de estado con el esperado.
- Probé las dos páginas con la API encendida (aviso verde) y apagada (aviso amarillo, `localStorage`).
- Hice la **prueba de fuego de la base de datos**: creé una tarea, reinicié el servidor y la tarea seguía ahí.
- El primer diseño del contacto tenía `direccion` y `genero`; lo cambié a `email` porque la guía del docente pide `nombre, apellido, telefono, email, ciudad` y las pruebas lo revisan.
- La primera versión de la API usaba rutas con `/api/tareas`; la cambié a `/tareas` y `/contactos`, como pide la guía.

La IA me ayudó a avanzar rápido, pero todo lo verifiqué ejecutándolo. Estoy en capacidad de explicar cada parte del código.

---

## Flujo de trabajo con Git

```
main
├── feature/todo-list      → To Do List (PR #1)
├── feature/contact-list   → Contact List (PR #2)
├── feature/api            → primera versión de la API (PR #3)
└── feature/api-express    → API organizada + validaciones + SQLite
```

Cada parte tiene su propio commit (`fix`, `feat(contactos)`, `refactor`, `test`, `docs(bd)`, `feat(db)`).
