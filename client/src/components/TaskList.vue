<script setup>
// ES: Lista de tasks con soporte de drag-and-drop.
// EN: Tasks list with drag-and-drop support.

import draggable from 'vuedraggable'
// ES: `computed` nos permite crear un v-model proxy para `modelValue`.
// EN: `computed` lets us create a v-model proxy for `modelValue`.
import { computed } from 'vue'

// ES: Definimos props y las guardamos en una variable para poder usarlas en el script.
// EN: Define props and store them in a variable so we can use them in the script.
const props = defineProps({
  // ES: Lista actual (ya filtrada o completa, según el padre).
  // EN: Current list (already filtered or full, depending on parent).
  modelValue: {
    type: Array,
    required: true,
  },
  // ES: Bloquea interacciones cuando hay requests.
  // EN: Disable interactions while requests are running.
  busy: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits([
  // ES/EN: v-model.
  'update:modelValue',
  // ES/EN: eventos por item.
  'toggle',
  'edit',
  'delete',
  // ES/EN: cuando termina el drag.
  'drag-end',
])

// ES: Creamos un proxy para usar `v-model` en el componente `draggable`.
// EN: Create a proxy to use `v-model` on the `draggable` component.
const listModel = computed({
  get() {
    return Array.isArray(props.modelValue) ? props.modelValue : []
  },
  set(next) {
    // ES: Emitimos el nuevo orden al padre.
    // EN: Emit the new order to the parent.
    emit('update:modelValue', next)
  },
})
</script>

<template>
  <draggable
    class="space-y-2"
    item-key="id"
    v-model="listModel"
    :disabled="busy"
    handle=".drag-handle"
    @end="emit('drag-end')"
  >
    <template #item="{ element }">
      <div class="flex gap-2">
        <div
          class="drag-handle flex w-9 items-center justify-center rounded-xl border border-slate-300/70 bg-white text-slate-900 shadow-sm hover:bg-yellow-50 dark:border-white/10 dark:bg-white/5 dark:text-yellow-300 dark:hover:bg-white/10"
          title="Arrastrar"
        >
          <!-- ES: Icono simple tipo grip. EN: Simple grip icon. -->
          <span class="text-sm">⋮⋮</span>
        </div>

        <div class="flex-1">
          <slot
            name="item"
            :task="element"
            :onToggle="() => emit('toggle', element)"
            :onEdit="() => emit('edit', element)"
            :onDelete="() => emit('delete', element)"
          />
        </div>
      </div>
    </template>
  </draggable>
</template>
