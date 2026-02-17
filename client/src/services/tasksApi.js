// ES: Capa de acceso a la API REST de tasks.
// EN: Data-access layer for the tasks REST API.

import { apiClient } from './apiClient'

// ES: Tip: mantenemos rutas en inglés.
// EN: Tip: keep routes in English.
const TASKS_BASE_PATH = '/api/tasks'

// ES: Lee todas las tasks.
// EN: Read all tasks.
export async function fetchTasks() {
  const response = await apiClient.get(TASKS_BASE_PATH)
  return response.data
}

// ES: Crea una task.
// EN: Create a task.
export async function createTask(payload) {
  const response = await apiClient.post(TASKS_BASE_PATH, payload)
  return response.data
}

// ES: Actualiza una task por id.
// EN: Update a task by id.
export async function updateTask(id, payload) {
  const response = await apiClient.put(`${TASKS_BASE_PATH}/${id}`, payload)
  return response.data
}

// ES: Elimina una task por id.
// EN: Delete a task by id.
export async function deleteTask(id) {
  await apiClient.delete(`${TASKS_BASE_PATH}/${id}`)
}

// ES: Reordena tasks enviando array de ids.
// EN: Reorder tasks by sending an ordered id array.
export async function reorderTasks(orderedIds) {
  const response = await apiClient.patch(`${TASKS_BASE_PATH}/reorder`, {
    orderedIds,
  })
  return response.data
}
