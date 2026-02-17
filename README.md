# Wolverine Theme To-Do App (Vue 3 + Pinia + Express)

Aplicación To-Do end-to-end con:

- Frontend: Vue 3 + Pinia + Tailwind CSS + drag-and-drop (vuedraggable)
- Backend: Node.js + Express + persistencia en archivo JSON (`server/db.json`)
- API REST: CRUD + reordenamiento
- UI: responsive, con toggle de tema (claro/oscuro)

## Requisitos

- Node.js 18+ (recomendado)
- npm 9+

## Estructura del proyecto

- `server/`: API (Express)
- `client/`: Frontend (Vue + Vite)

## Instalación

### 1) Backend

```bash
cd server
npm install
```

### 2) Frontend

```bash
cd client
npm install
```

## Ejecución (desarrollo)

Necesitas correr **backend** y **frontend** en dos terminales diferentes.

### 1) Levantar backend

Desde `server/`:

```bash
node index.js
```

- Backend por defecto: `http://localhost:5175`
- Health check: `http://localhost:5175/health`

### 2) Levantar frontend

Desde `client/`:

```bash
npm run dev
```

- Frontend (Vite) por defecto: `http://localhost:5173`

> Nota: el frontend usa proxy de Vite para llamar al backend por `/api`.

## Probar la API (manual)

### Obtener tareas

```bash
curl http://localhost:5175/api/tasks
```

### Crear una tarea

```bash
curl -X POST http://localhost:5175/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Comprar mercado","description":"Leche, pan, huevos"}'
```

## Pruebas

Actualmente no hay pruebas automatizadas.

### Checklist manual recomendado

- Crear tarea
- Editar tarea
- Completar/pendiente
- Eliminar tarea
- Filtrar (Todas / Pendientes / Completadas)
- Drag-and-drop (solo en "Todas") y verificar que persiste al recargar
- Toggle de tema (claro/oscuro)

## Publicar en GitHub / GitLab

### 1) Inicializar repo (si aún no existe)

En la **raíz** del proyecto (donde está este `README.md`):

```bash
git init
git add .
git commit -m "Initial commit: To-Do App (Vue + Express)"
```

### 2) Crear el repo remoto

Crea un repositorio vacío en GitHub o GitLab.

### 3) Conectar y subir

Reemplaza la URL por la de tu repo:

```bash
git branch -M main
git remote add origin https://github.com/USUARIO/NOMBRE_REPO.git
git push -u origin main
```

## Notas

- Persistencia local en `server/db.json`.
- Si el puerto del backend estuviera ocupado, cambia el puerto en `server/index.js` o detén el proceso que lo esté usando.
