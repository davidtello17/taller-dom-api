CREATE TABLE IF NOT EXISTS tareas (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo     TEXT    NOT NULL,
  completada INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS contactos (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre   TEXT NOT NULL,
  apellido TEXT,
  telefono TEXT NOT NULL,
  email    TEXT,
  ciudad   TEXT
);
