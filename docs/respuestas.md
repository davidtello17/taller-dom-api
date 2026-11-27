# Respuestas: Parte 1 (API de tareas)

## 1. ¿Qué hace `??` en `req.body.titulo ?? tarea.titulo`? ¿Qué pasaría con `||` si envías `"completada": false`?

`??` (*nullish coalescing*) usa el valor de la derecha **solo si el de la izquierda es `null` o `undefined`**. Si el cliente no envía `titulo`, se conserva el título que ya tenía la tarea.

`||` usa el valor de la derecha cuando el de la izquierda es **cualquier valor falso** (`false`, `0`, `''`, `null`, `undefined`). Si envío `"completada": false`, con `||` quedaría `false || tarea.completada`, que devuelve el valor anterior (`true`). **Nunca podría desmarcar una tarea.** Con `??`, `false` sí se respeta.

```js
false || true   // true   ← ignora el false que envié
false ?? true   // false  ← respeta el false
```

## 2. ¿Por qué `DELETE` responde `204` y no `200`? ¿Por qué `res.status(204).send()` no lleva JSON?

`204 No Content` significa "la operación salió bien y **no hay nada que devolver**". Después de eliminar, la tarea ya no existe, así que no hay un recurso que mandar. Por definición del protocolo HTTP, una respuesta `204` **no puede tener cuerpo**; por eso se usa `send()` vacío y no `json(...)`.

## 3. ¿Qué hace `splice(indice, 1)`?

Modifica el arreglo **original**: a partir de la posición `indice` elimina `1` elemento. Por ejemplo, si la tarea está en la posición 2, `tareas.splice(2, 1)` la quita del arreglo. Se combina con `findIndex`, que devuelve `-1` si no la encuentra (en ese caso respondemos `404`).

## 4. ¿En qué se diferencian `PUT` y `PATCH`?

- `PUT` **reemplaza** el recurso: se envían todos sus datos.
- `PATCH` **modifica parcialmente**: se envían solo los campos que cambian.

En esta API, `PUT /contactos/:id` funciona como un reemplazo (pide los datos completos y valida `nombre` y `telefono`), mientras que `PUT /tareas/:id` acepta cambios parciales (`titulo` y/o `completada`), que en rigor es lo que haría un `PATCH`.

## 5. ¿Por qué `Number(req.params.id)` y no `parseInt(req.params.id)`?

`parseInt` lee números **hasta donde puede** e ignora lo demás; `Number` convierte el texto completo o devuelve `NaN`:

```js
parseInt('1abc')  // 1    ← DELETE /tareas/1abc borraría la tarea 1
Number('1abc')    // NaN  ← no coincide con ningún id → 404
```

Con `Number`, una URL mal escrita no termina modificando o borrando un recurso por accidente.
