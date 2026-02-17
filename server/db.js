// ES: Importamos el módulo de sistema de archivos para leer/escribir el JSON.
// EN: Import the file system module to read/write the JSON file.
import fs from "fs";
// ES: Importamos utilidades de rutas para construir paths seguros.
// EN: Import path utilities to build safe file paths.
import path from "path";

// ES: Ruta del archivo donde persistimos las tareas.
// EN: File path where we persist the tasks.
// ES: `process.cwd()` es el directorio desde el que se ejecuta Node.
// EN: `process.cwd()` is the directory where Node is executed from.
const DB_FILE = path.join(process.cwd(), "db.json");

// ES: Estructura por defecto de la base de datos.
// EN: Default database shape.
// ES: Usamos un objeto simple con un arreglo `tasks`.
// EN: We use a simple object with a `tasks` array.
const DEFAULT_DB = {
  tasks: []
};

// ES: Lee la base de datos desde disco (si no existe, la crea).
// EN: Reads the database from disk (creates it if missing).
export function readDb() {
  // ES: Si el archivo no existe, lo creamos con el contenido por defecto.
  // EN: If the file does not exist, create it with the default content.
  if (!fs.existsSync(DB_FILE)) {
    // ES: Guardamos el JSON formateado (indentación de 2 espacios).
    // EN: Save formatted JSON (2-space indentation).
    fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), "utf-8");
    // ES: Retornamos una copia para evitar mutaciones accidentales.
    // EN: Return a clone to avoid accidental mutations.
    return structuredClone(DEFAULT_DB);
  }

  // ES: Leemos el archivo como texto UTF-8.
  // EN: Read the file as UTF-8 text.
  const raw = fs.readFileSync(DB_FILE, "utf-8");
  try {
    // ES: Parseamos el texto a objeto JavaScript.
    // EN: Parse the text into a JavaScript object.
    const parsed = JSON.parse(raw);
    // ES/EN: Garantiza la forma mínima.
    return {
      // ES: Si el archivo viejo usa `todos`, lo migramos a `tasks`.
      // EN: If the old file uses `todos`, migrate it to `tasks`.
      // ES: Si `parsed.tasks` no es un array, devolvemos array vacío.
      // EN: If `parsed.tasks` is not an array, return an empty array.
      tasks: Array.isArray(parsed?.tasks)
        ? parsed.tasks
        : Array.isArray(parsed?.todos)
          ? parsed.todos
          : []
    };
  } catch {
    // ES: Si el JSON está corrupto, lo reseteamos al valor por defecto.
    // EN: If the JSON is corrupted, reset it to the default value.
    fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), "utf-8");
    // ES/EN: Devolvemos una copia limpia.
    return structuredClone(DEFAULT_DB);
  }
}

// ES: Guarda toda la base de datos (write-through).
// EN: Saves the whole database (write-through).
export function writeDb(db) {
  // ES: Escribimos el objeto completo en disco.
  // EN: Write the full object to disk.
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
}

// ES: Helper para ordenar por el campo `order`.
// EN: Helper to sort by the `order` field.
export function sortByOrder(a, b) {
  // ES: Si `order` no existe, usamos 0 como fallback.
  // EN: If `order` is missing, use 0 as a fallback.
  return (a.order ?? 0) - (b.order ?? 0);
}
