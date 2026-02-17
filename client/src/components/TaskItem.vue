<script setup>
// ES: Este componente representa una task individual.
// EN: This component represents a single task.

import { computed, ref } from 'vue'

const props = defineProps({
  task: {
    type: Object,
    required: true,
  },
  busy: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['toggle', 'edit', 'delete'])

// ES: Estado local para hover/confirm.
// EN: Local state for hover/confirm.
const confirmingDelete = ref(false)

// ES: Texto tachado si está completada.
// EN: Strikethrough text if completed.
const titleClass = computed(() =>
  props.task.completed
    ? 'line-through text-slate-400 dark:text-slate-500'
    : 'text-slate-900 dark:text-slate-100'
)

function onDeleteClick() {
  if (props.busy) return

  // ES: Click 1 pide confirmación, click 2 confirma.
  // EN: Click 1 asks for confirmation, click 2 confirms.
  if (!confirmingDelete.value) {
    confirmingDelete.value = true
    // ES/EN: Auto-reset después de 3s.
    setTimeout(() => {
      confirmingDelete.value = false
    }, 3000)
    return
  }

  emit('delete')
  confirmingDelete.value = false
}
</script>

<template>
  <div
    class="flex items-start gap-3 rounded-2xl border border-slate-300/70 bg-white p-3 shadow-sm dark:border-white/10 dark:bg-white/5"
  >
    <input
      type="checkbox"
      class="mt-1 h-4 w-4 accent-yellow-400"
      :checked="task.completed"
      :disabled="busy"
      @change="emit('toggle')"
    />

    <div class="min-w-0 flex-1">
      <div class="flex items-start justify-between gap-3">
        <h3 class="truncate text-sm font-semibold" :class="titleClass">
          {{ task.title }}
        </h3>

        <div class="flex gap-2">
          <button
            type="button"
            class="rounded-xl border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-800 hover:bg-yellow-50 disabled:opacity-60 dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/10"
            :disabled="busy"
            @click="emit('edit')"
          >
            Editar
          </button>

          <button
            type="button"
            class="rounded-xl px-3 py-1 text-xs font-extrabold text-slate-900 disabled:opacity-60"
            :class="
              confirmingDelete
                ? 'bg-rose-300 hover:bg-rose-400'
                : 'bg-yellow-300 hover:bg-yellow-400'
            "
            :disabled="busy"
            @click="onDeleteClick"
          >
            {{ confirmingDelete ? 'Confirmar' : 'Eliminar' }}
          </button>
        </div>
      </div>

      <p
        v-if="task.description"
        class="mt-1 break-words text-xs text-slate-600 dark:text-slate-300"
      >
        {{ task.description }}
      </p>

      <p class="mt-2 text-[10px] text-slate-400 dark:text-slate-500">
        <!-- ES: Metadatos. EN: Metadata. -->
        Actualizado: {{ new Date(task.updatedAt).toLocaleString() }}
      </p>
    </div>
  </div>
</template>
