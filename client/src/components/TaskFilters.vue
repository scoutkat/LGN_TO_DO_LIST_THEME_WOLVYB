<script setup>
// ES: Importamos las constantes de filtros desde el store.
// EN: Import filter constants from the store.
import { TASK_FILTER } from '../stores/tasksStore'

// ES: Props: filtro actual.
// EN: Props: current filter.
defineProps({
  modelValue: {
    type: String,
    required: true,
  },
})

// ES: Emitimos para v-model.
// EN: Emit for v-model.
const emit = defineEmits(['update:modelValue'])

// ES: Botones disponibles.
// EN: Available buttons.
const options = [
  { value: TASK_FILTER.ALL, label: 'Todas' },
  { value: TASK_FILTER.COMPLETED, label: 'Completadas' },
  { value: TASK_FILTER.PENDING, label: 'Pendientes' },
]

// ES: Helper para actualizar el filtro.
// EN: Helper to update the filter.
function setFilter(value) {
  emit('update:modelValue', value)
}
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <button
      v-for="opt in options"
      :key="opt.value"
      type="button"
      class="rounded-full px-3 py-1 text-sm font-semibold transition"
      :class="
        modelValue === opt.value
          ? 'bg-slate-950 text-yellow-300 shadow-sm dark:bg-yellow-300 dark:text-slate-950'
          : 'border border-slate-300/70 bg-white text-slate-800 hover:bg-yellow-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-900'
      "
      @click="setFilter(opt.value)"
    >
      {{ opt.label }}
    </button>
  </div>
</template>
