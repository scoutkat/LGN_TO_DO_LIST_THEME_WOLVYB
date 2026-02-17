<script setup>
// ES: Importamos utilidades reactivas de Vue.
// EN: Import Vue reactive utilities.
import { reactive, watch } from 'vue'

// ES: Props: `modelValue` permite usar v-model para editar.
// EN: Props: `modelValue` enables v-model usage for editing.
const props = defineProps({
  modelValue: {
    type: Object,
    default: null,
  },
  submitting: {
    type: Boolean,
    default: false,
  },
})

// ES: Eventos emitidos hacia el padre.
// EN: Events emitted to the parent.
const emit = defineEmits(['submit', 'cancel'])

// ES: Estado local del formulario.
// EN: Local form state.
const form = reactive({
  title: '',
  description: '',
})

// ES: Cuando cambia `modelValue`, sincronizamos el formulario.
// EN: When `modelValue` changes, sync the form.
watch(
  () => props.modelValue,
  (value) => {
    form.title = value?.title ?? ''
    form.description = value?.description ?? ''
  },
  { immediate: true }
)

// ES: Validación mínima del lado UI.
// EN: Minimal UI-side validation.
function canSubmit() {
  return form.title.trim().length > 0
}

// ES: Enviamos datos limpios al padre.
// EN: Send sanitized data to parent.
function onSubmit() {
  if (!canSubmit() || props.submitting) return

  emit('submit', {
    title: form.title.trim(),
    description: form.description.trim(),
  })
}
</script>

<template>
  <form
    class="rounded-2xl border border-slate-300/70 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/5"
    @submit.prevent="onSubmit"
  >
    <div class="mb-3">
      <label
        class="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
      >
        Título
      </label>
      <input
        v-model="form.title"
        type="text"
        class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none ring-0 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-200 dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:ring-yellow-500/20"
        placeholder="Ej: Comprar mercado"
        :disabled="submitting"
      />
      <p
        v-if="!form.title.trim()"
        class="mt-1 text-xs text-slate-500 dark:text-slate-400"
      >
        <!-- ES: Mensaje de ayuda. EN: Helper message. -->
        El título es obligatorio.
      </p>
    </div>

    <div class="mb-3">
      <label
        class="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
      >
        Descripción
      </label>
      <textarea
        v-model="form.description"
        rows="3"
        class="w-full resize-none rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-200 dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:ring-yellow-500/20"
        placeholder="Detalles opcionales"
        :disabled="submitting"
      />
    </div>

    <div class="flex flex-wrap gap-2">
      <button
        type="submit"
        class="rounded-xl bg-slate-950 px-4 py-2 text-sm font-extrabold text-yellow-300 shadow-sm hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
        :disabled="submitting || !form.title.trim()"
      >
        {{ modelValue ? 'Actualizar tarea' : 'Agregar tarea' }}
      </button>

      <button
        type="button"
        class="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-900"
        :disabled="submitting"
        @click="emit('cancel')"
      >
        Cancelar
      </button>
    </div>
  </form>
</template>
