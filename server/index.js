// ES: Importamos Express para crear el servidor HTTP y definir rutas.
// EN: Import Express to create the HTTP server and define routes.
import express from "express";
// ES: Importamos CORS para permitir llamadas desde el frontend en otro origen/puerto.
// EN: Import CORS to allow calls from a frontend running on another origin/port.
import cors from "cors";
// ES: Importamos nanoid para generar IDs únicos para las tareas.
// EN: Import nanoid to generate unique IDs for tasks.
import { nanoid } from "nanoid";
// ES: Importamos helpers de persistencia (leer/escribir) y orden.
// EN: Import persistence helpers (read/write) and sorting.
import { readDb, writeDb, sortByOrder } from "./db.js";

// ES: Puerto del servidor (se puede sobrescribir con la variable de entorno PORT).
// EN: Server port (can be overridden with the PORT environment variable).
const PORT = process.env.PORT || 5175;

// ES: Creamos la instancia principal de la app Express.
// EN: Create the main Express app instance.
const app = express();

// ES: Middleware CORS: habilita el acceso desde el navegador (cross-origin).
// EN: CORS middleware: enables browser access (cross-origin).
app.use(cors());

// ES: Middleware JSON: parsea `Content-Type: application/json`.
// EN: JSON middleware: parses `Content-Type: application/json`.
app.use(express.json());

// ES: Healthcheck simple para verificar que el servidor responde.
// EN: Simple healthcheck to verify the server is responding.
app.get("/health", (_req, res) => {
  // ES: Respondemos con JSON `{ ok: true }`.
  // EN: Respond with JSON `{ ok: true }`.
  res.json({ ok: true });
});

// ES: Endpoint para obtener todas las tareas.
// EN: Endpoint to get all tasks.
app.get("/api/tasks", (_req, res) => {
  // ES: Leemos la base de datos desde disco.
  // EN: Read the database from disk.
  const db = readDb();
  // ES: Clonamos y ordenamos por `order` para mantener el orden de UI.
  // EN: Clone and sort by `order` to keep UI ordering.
  const tasks = [...db.tasks].sort(sortByOrder);
  // ES/EN: Devolvemos la lista completa.
  res.json(tasks);
});

// ES: Endpoint para crear una tarea.
// EN: Endpoint to create a task.
app.post("/api/tasks", (req, res) => {
  // ES: Extraemos `title` y `description` del body; si no existe, usamos `{}`.
  // EN: Extract `title` and `description` from the body; fallback to `{}`.
  const { title, description } = req.body ?? {};

  // ES: Validación: `title` debe existir y ser string.
  // EN: Validation: `title` must exist and be a string.
  if (!title || typeof title !== "string") {
    // ES: 400 Bad Request si falta el título.
    // EN: 400 Bad Request if title is missing.
    return res.status(400).json({ message: "title is required" });
  }

  // ES/EN: Leemos DB para calcular el orden y guardar.
  const db = readDb();

  // ES: Hallamos el máximo `order` para insertar al final.
  // EN: Find the max `order` so the new item is appended.
  const maxOrder = db.tasks.reduce((acc, t) => Math.max(acc, t.order ?? 0), 0);

  // ES: Construimos el objeto de la tarea.
  // EN: Build the task object.
  const task = {
    // ES: ID único.
    // EN: Unique ID.
    id: nanoid(),
    // ES: Normalizamos el texto.
    // EN: Normalize the text.
    title: title.trim(),
    // ES: Si no hay descripción, dejamos string vacío.
    // EN: If no description, keep an empty string.
    description: typeof description === "string" ? description.trim() : "",
    // ES: Por defecto, una tarea nueva está pendiente.
    // EN: By default, a new task is pending.
    completed: false,
    // ES: Se asigna `order` incremental.
    // EN: Assign an incremental `order`.
    order: maxOrder + 1,
    // ES/EN: Metadatos de auditoría.
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  // ES: Insertamos la tarea en memoria.
  // EN: Push the task in memory.
  db.tasks.push(task);
  // ES: Persistimos a disco.
  // EN: Persist to disk.
  writeDb(db);

  // ES: 201 Created devolviendo la tarea creada.
  // EN: 201 Created returning the created task.
  return res.status(201).json(task);
});

// ES: Endpoint para actualizar una tarea por `id`.
// EN: Endpoint to update a task by `id`.
app.put("/api/tasks/:id", (req, res) => {
  // ES/EN: `id` viene en la URL.
  const { id } = req.params;
  // ES/EN: Campos actualizables vienen en el body.
  const { title, description, completed, order } = req.body ?? {};

  // ES/EN: Leemos DB y buscamos la tarea.
  const db = readDb();
  // ES: Ubicamos índice por ID.
  // EN: Find the index by ID.
  const idx = db.tasks.findIndex((t) => t.id === id);

  // ES: Si no existe, devolvemos 404.
  // EN: If it doesn't exist, return 404.
  if (idx === -1) {
    return res.status(404).json({ message: "task not found" });
  }

  // ES/EN: Estado actual.
  const current = db.tasks[idx];

  // ES: Construimos el siguiente estado mezclando valores válidos.
  // EN: Build the next state by merging valid values.
  const next = {
    // ES/EN: Copiamos lo actual.
    ...current,
    // ES: Si viene `title` string, lo normalizamos.
    // EN: If `title` comes as a string, normalize it.
    title: typeof title === "string" ? title.trim() : current.title,
    // ES: Si viene `description` string, la normalizamos.
    // EN: If `description` comes as a string, normalize it.
    description:
      typeof description === "string" ? description.trim() : current.description,
    // ES: `completed` solo si es boolean.
    // EN: `completed` only if boolean.
    completed: typeof completed === "boolean" ? completed : current.completed,
    // ES: `order` solo si es number.
    // EN: `order` only if number.
    order: typeof order === "number" ? order : current.order,
    // ES/EN: Actualizamos timestamp.
    updatedAt: new Date().toISOString()
  };

  // ES: Evitamos que el título quede vacío.
  // EN: Prevent the title from becoming empty.
  if (!next.title) {
    return res.status(400).json({ message: "title cannot be empty" });
  }

  // ES: Guardamos en el array y persistimos.
  // EN: Save in the array and persist.
  db.tasks[idx] = next;
  writeDb(db);

  // ES/EN: Devolvemos la tarea actualizada.
  return res.json(next);
});

// ES: Endpoint para reordenar tareas (usado por drag-and-drop).
// EN: Endpoint to reorder tasks (used by drag-and-drop).
app.patch("/api/tasks/reorder", (req, res) => {
  // ES/EN: Esperamos un array `orderedIds` en el body.
  const { orderedIds } = req.body ?? {};

  // ES: Validación: debe ser array.
  // EN: Validation: must be an array.
  if (!Array.isArray(orderedIds)) {
    return res.status(400).json({ message: "orderedIds must be an array" });
  }

  // ES/EN: Leemos DB y creamos un mapa ID->task para acceso rápido.
  const db = readDb();
  const idToTask = new Map(db.tasks.map((t) => [t.id, t]));

  // ES: Reasignamos `order` según la posición del array.
  // EN: Reassign `order` based on the array position.
  orderedIds.forEach((id, index) => {
    // ES/EN: Buscamos la tarea por ID.
    const task = idToTask.get(id);
    // ES: Solo actualizamos si existe.
    // EN: Only update if it exists.
    if (task) {
      // ES/EN: `order` empieza en 1.
      task.order = index + 1;
      // ES/EN: Actualizamos timestamp.
      task.updatedAt = new Date().toISOString();
    }
  });

  // ES/EN: Persistimos cambios y devolvemos la lista ordenada.
  writeDb(db);
  const tasks = [...db.tasks].sort(sortByOrder);
  return res.json(tasks);
});

// ES: Endpoint para eliminar una tarea por ID.
// EN: Endpoint to delete a task by ID.
app.delete("/api/tasks/:id", (req, res) => {
  // ES/EN: `id` viene en params.
  const { id } = req.params;

  // ES/EN: Leemos la DB para modificarla.
  const db = readDb();
  // ES: Guardamos el tamaño anterior para detectar si realmente se eliminó.
  // EN: Store previous length to detect if we actually deleted something.
  const before = db.tasks.length;
  // ES: Filtramos removiendo el elemento con el ID.
  // EN: Filter out the element matching the ID.
  db.tasks = db.tasks.filter((t) => t.id !== id);

  // ES: Si la longitud no cambió, no se encontró.
  // EN: If length didn't change, it was not found.
  if (db.tasks.length === before) {
    return res.status(404).json({ message: "task not found" });
  }

  // ES/EN: Persistimos y devolvemos 204 No Content.
  writeDb(db);
  return res.status(204).send();
});

// ES: Iniciamos el servidor HTTP.
// EN: Start the HTTP server.
app.listen(PORT, () => {
  // ES: Log de arranque para copiar/pegar la URL.
  // EN: Startup log so you can copy/paste the URL.
  console.log(`Server running on http://localhost:${PORT}`);
});
