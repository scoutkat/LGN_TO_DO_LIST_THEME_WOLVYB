// ES: Store centralizado de tasks usando Pinia.
// EN: Centralized tasks store using Pinia.

import { defineStore } from 'pinia'
import {
  fetchTasks,
  createTask,
  updateTask,
  deleteTask,
  reorderTasks,
} from '../services/tasksApi'

// ES: Estados de filtro.
// EN: Filter states.
export const TASK_FILTER = {
  ALL: 'all',
  COMPLETED: 'completed',
  PENDING: 'pending',
}

export const useTasksStore = defineStore('tasks', {
  // ES: Estado global.
  // EN: Global state.
  state: () => ({
    // ES: Lista de tasks.
    // EN: Tasks list.
    tasks: [],

    // ES: Filtro actual.
    // EN: Current filter.
    filter: TASK_FILTER.ALL,

    // ES: Flags de UI para llamadas HTTP.
    // EN: UI flags for HTTP calls.
    loading: false,
    error: null,
  }),

  getters: {
    // ES: Aplica filtro (all/completed/pending) para pintar en UI.
    // EN: Apply filter (all/completed/pending) to render in UI.
    filteredTasks(state) {
      if (state.filter === TASK_FILTER.COMPLETED) {
        return state.tasks.filter((t) => t.completed)
      }

      if (state.filter === TASK_FILTER.PENDING) {
        return state.tasks.filter((t) => !t.completed)
      }

      return state.tasks
    },
  },

  actions: {
    // ES: Helper para setear error en formato string.
    // EN: Helper to set error as a string.
    setError(error) {
      if (!error) {
        this.error = null
        return
      }

      // ES: Normalizamos distintos tipos de error.
      // EN: Normalize different error shapes.
      this.error =
        typeof error === 'string'
          ? error
          : error?.response?.data?.message || error?.message || 'Unknown error'
    },

    // ES: Carga inicial de tasks.
    // EN: Initial tasks load.
    async loadTasks() {
      this.loading = true
      this.setError(null)

      try {
        const tasks = await fetchTasks()
        // ES: Guardamos en el store.
        // EN: Store them.
        this.tasks = Array.isArray(tasks) ? tasks : []
      } catch (error) {
        this.setError(error)
      } finally {
        this.loading = false
      }
    },

    // ES: Cambia el filtro.
    // EN: Change filter.
    setFilter(filter) {
      this.filter = Object.values(TASK_FILTER).includes(filter)
        ? filter
        : TASK_FILTER.ALL
    },

    // ES: Crear task (optimista simple: esperamos respuesta).
    // EN: Create task (simple non-optimistic: wait for response).
    async addTask({ title, description }) {
      this.loading = true
      this.setError(null)

      try {
        const created = await createTask({ title, description })
        this.tasks = [...this.tasks, created]
      } catch (error) {
        this.setError(error)
      } finally {
        this.loading = false
      }
    },

    // ES: Actualizar task.
    // EN: Update task.
    async editTask(id, patch) {
      this.loading = true
      this.setError(null)

      try {
        const updated = await updateTask(id, patch)
        this.tasks = this.tasks.map((t) => (t.id === id ? updated : t))
      } catch (error) {
        this.setError(error)
      } finally {
        this.loading = false
      }
    },

    // ES: Eliminar task.
    // EN: Delete task.
    async removeTask(id) {
      this.loading = true
      this.setError(null)

      try {
        await deleteTask(id)
        this.tasks = this.tasks.filter((t) => t.id !== id)
      } catch (error) {
        this.setError(error)
      } finally {
        this.loading = false
      }
    },

    // ES: Reordenar tasks (drag-and-drop) y persistir en backend.
    // EN: Reorder tasks (drag-and-drop) and persist to backend.
    async persistReorder(nextTasks) {
      // ES: Guardamos un snapshot por si falla.
      // EN: Keep a snapshot in case it fails.
      const previousTasks = this.tasks

      // ES: Actualizamos UI de inmediato.
      // EN: Update UI immediately.
      this.tasks = nextTasks

      this.loading = true
      this.setError(null)

      try {
        const orderedIds = nextTasks.map((t) => t.id)
        const persisted = await reorderTasks(orderedIds)
        this.tasks = Array.isArray(persisted) ? persisted : nextTasks
      } catch (error) {
        // ES: Revertimos si hay error.
        // EN: Revert on error.
        this.tasks = previousTasks
        this.setError(error)
      } finally {
        this.loading = false
      }
    },
  },
})
