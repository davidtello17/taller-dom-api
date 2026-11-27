# Modelo de datos

Diseño de las dos tablas de la API. Es el mismo diseño que usa `src/db/schema.sql`.

## Tabla: tareas

| Columna    | Tipo    | Obligatoria | Notas                         |
| ---------- | ------- | ----------- | ----------------------------- |
| id         | INTEGER | sí          | PRIMARY KEY, AUTOINCREMENT    |
| titulo     | TEXT    | sí          | No puede estar vacío          |
| completada | INTEGER | sí          | 0 = pendiente, 1 = completada (DEFAULT 0). SQLite no tiene booleanos |

## Tabla: contactos

| Columna  | Tipo    | Obligatoria | Notas                                         |
| -------- | ------- | ----------- | --------------------------------------------- |
| id       | INTEGER | sí          | PRIMARY KEY, AUTOINCREMENT                    |
| nombre   | TEXT    | sí          |                                               |
| apellido | TEXT    | no          |                                               |
| telefono | TEXT    | sí          | Solo dígitos, de 7 a 10 (lo valida la API). Es TEXT para no perder ceros a la izquierda |
| email    | TEXT    | no          | Si viene, debe contener `@` (lo valida la API) |
| ciudad   | TEXT    | no          |                                               |

## Relación con la API

```
POST /contactos  →  controlador valida  →  modelo  →  INSERT INTO contactos ...
GET  /tareas     →  controlador         →  modelo  →  SELECT * FROM tareas
```

- La base de datos genera el `id` (`AUTOINCREMENT`): el cliente nunca lo envía.
- `NOT NULL` es una segunda capa de validación: aunque el controlador fallara, la base de datos no guarda una tarea sin título ni un contacto sin teléfono.
