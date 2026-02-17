<script setup>
 // ES: Pantalla principal de la app To-Do.
 // EN: Main screen of the To-Do app.
 
 // ES: Importamos helpers de Vue.
 // EN: Import Vue helpers.
 import { computed, onMounted, ref } from 'vue'
 
 // ES: Importamos stores Pinia.
 // EN: Import Pinia stores.
 import { TASK_FILTER, useTasksStore } from './stores/tasksStore'
 import { useUiStore } from './stores/uiStore'
 
 // ES: Importamos componentes de UI.
 // EN: Import UI components.
 import TaskForm from './components/TaskForm.vue'
 import TaskFilters from './components/TaskFilters.vue'
 import TaskItem from './components/TaskItem.vue'
 import TaskList from './components/TaskList.vue'
 
 // ES: Instancias de store.
 // EN: Store instances.
 const tasksStore = useTasksStore()
 const uiStore = useUiStore()
 
 // ES: Estado para edición: task seleccionada (o null si estamos creando).
 // EN: Editing state: selected task (or null when creating).
 const editingTask = ref(null)

 // ES: Control de sidebar (mobile + desktop).
 // EN: Sidebar state (mobile + desktop).
 const sidebarOpen = ref(false)
 
 // ES: Derivados de store.
 // EN: Store-derived values.
 const tasks = computed(() => tasksStore.tasks)
 const filteredTasks = computed(() => tasksStore.filteredTasks)
 const loading = computed(() => tasksStore.loading)
 const error = computed(() => tasksStore.error)
 const currentFilter = computed({
   get() {
     return tasksStore.filter
   },
   set(value) {
     tasksStore.setFilter(value)
   },
 })
 
 // ES: Drag-and-drop solo es seguro cuando el filtro es ALL.
 // EN: Drag-and-drop is only safe when filter is ALL.
 const dragEnabled = computed(() => currentFilter.value === TASK_FILTER.ALL)
 
 // ES: Para v-model del listado (solo se usa para reordenar cuando ALL).
 // EN: v-model for the list (used for reorder when ALL).
 const listModel = computed({
   get() {
     // ES: Usamos la lista completa para reordenar.
     // EN: Use the full list for reordering.
     return tasks.value
   },
   set(next) {
     // ES: Solo aplicamos reordenamiento si el drag está habilitado.
     // EN: Only apply reorder if drag is enabled.
     if (!dragEnabled.value) return
     // ES: Persistimos el nuevo orden.
     // EN: Persist the new order.
     tasksStore.persistReorder(next)
   },
 })
 
 // ES: Acciones UI.
 // EN: UI actions.
 function startEdit(task) {
   editingTask.value = task
 }
 
 function cancelEdit() {
   editingTask.value = null
 }

 // ES: Alterna sidebar en mobile.
 // EN: Toggle sidebar in mobile.
 function toggleSidebar() {
   sidebarOpen.value = !sidebarOpen.value
 }
 
 async function handleFormSubmit(payload) {
   // ES: Si hay task en edición, hacemos update; si no, create.
   // EN: If editing, do update; otherwise, create.
   if (editingTask.value) {
     await tasksStore.editTask(editingTask.value.id, payload)
     editingTask.value = null
     return
   }
 
   await tasksStore.addTask(payload)
 }
 
 async function toggleCompleted(task) {
   await tasksStore.editTask(task.id, { completed: !task.completed })
 }
 
 async function removeTask(task) {
   await tasksStore.removeTask(task.id)
 }
 
 // ES: Inicialización: cargar tema y tasks.
 // EN: Initialization: load theme and tasks.
 onMounted(async () => {
   uiStore.initTheme()

   // ES: En escritorio abrimos la sidebar por defecto.
   // EN: On desktop we open the sidebar by default.
   if (window.matchMedia('(min-width: 1024px)').matches) {
     sidebarOpen.value = true
   }

   await tasksStore.loadTasks()
 })
 </script>
 
 <template>
  <div class="min-h-screen overflow-x-hidden bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
    <!-- ES: Overlay en mobile cuando la sidebar está abierta.
         EN: Mobile overlay when sidebar is open. -->
    <div
      v-if="sidebarOpen"
      class="fixed inset-0 z-40 bg-black/50 lg:hidden"
      @click="toggleSidebar"
    />

    <div class="mx-auto flex min-h-screen w-full max-w-6xl lg:relative">
      <!-- ES: Sidebar (colapsa en mobile).
           EN: Sidebar (collapses on mobile). -->
      <aside
        class="fixed left-0 top-0 z-50 h-full w-72 border-r border-slate-200 bg-slate-50 p-5 transition-transform duration-300 dark:border-white/10 dark:bg-slate-900"
        :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full'"
      >
        <div class="flex items-center justify-between">
          <div class="text-sm font-extrabold tracking-widest text-yellow-300">
            TODO
          </div>

          <button
            type="button"
            class="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-900 hover:bg-slate-50 lg:hidden dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/10"
            @click="toggleSidebar"
          >
            Cerrar
          </button>
        </div>

        <button
          type="button"
          class="mt-5 w-full rounded-xl bg-yellow-300 px-4 py-2 text-sm font-extrabold text-slate-950 shadow-sm hover:bg-yellow-200"
          @click="editingTask = null"
        >
          Nueva tarea
        </button>

        <nav class="mt-6 space-y-1 text-sm">
          <button
            type="button"
            class="w-full rounded-xl px-3 py-2 text-left font-semibold transition"
            :class="currentFilter === TASK_FILTER.ALL ? 'bg-white/10 text-yellow-300' : 'text-slate-200 hover:bg-white/5'"
            @click="currentFilter = TASK_FILTER.ALL"
          >
            Todas
          </button>
          <button
            type="button"
            class="w-full rounded-xl px-3 py-2 text-left font-semibold transition"
            :class="currentFilter === TASK_FILTER.PENDING ? 'bg-white/10 text-yellow-300' : 'text-slate-200 hover:bg-white/5'"
            @click="currentFilter = TASK_FILTER.PENDING"
          >
            Pendientes
          </button>
          <button
            type="button"
            class="w-full rounded-xl px-3 py-2 text-left font-semibold transition"
            :class="currentFilter === TASK_FILTER.COMPLETED ? 'bg-white/10 text-yellow-300' : 'text-slate-200 hover:bg-white/5'"
            @click="currentFilter = TASK_FILTER.COMPLETED"
          >
            Completadas
          </button>
        </nav>

        <div class="mt-8 rounded-2xl bg-white/5 p-4">
          <div class="text-xs text-slate-300">Progreso</div>
          <div class="mt-2 flex items-center justify-between">
            <div class="text-2xl font-extrabold text-yellow-300">
              {{ tasksStore.tasks.filter((t) => t.completed).length }}/{{ tasksStore.tasks.length || 0 }}
            </div>
            <div class="text-xs text-slate-300">completadas</div>
          </div>
          <div class="mt-3 h-2 w-full rounded-full bg-white/10">
            <div
              class="h-2 rounded-full bg-yellow-300"
              :style="{
                width:
                  tasksStore.tasks.length > 0
                    ? `${Math.round(
                        (tasksStore.tasks.filter((t) => t.completed).length /
                          tasksStore.tasks.length) *
                          100
                      )}%`
                    : '0%',
              }"
            />
          </div>
        </div>
      </aside>

      <!-- ES: Contenido principal (en mobile se empuja a la derecha cuando abre el menú).
           EN: Main content (on mobile it shifts right when the menu opens). -->
      <div
        class="flex w-full flex-1 flex-col transition-all duration-300"
        :class="
          sidebarOpen
            ? 'translate-x-72 lg:translate-x-0 lg:pl-72'
            : 'translate-x-0 lg:pl-0'
        "
      >
        <!-- ES: Topbar.
             EN: Topbar. -->
        <header class="sticky top-0 z-30 border-b border-slate-200 bg-slate-100/90 backdrop-blur dark:border-white/10 dark:bg-slate-950/90">
          <div class="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4">
            <button
              type="button"
              class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/10"
              @click="toggleSidebar"
            >
              Menú
            </button>

            <div class="flex-1">
              <div class="text-lg font-extrabold">Lista de tareas</div>
              <div class="text-xs text-slate-300">
                <!-- ES: Subtítulo. EN: Subtitle. -->
                Azul + amarillo, responsive, CRUD con API.
              </div>
            </div>

            <button
              type="button"
              class="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-white/5 dark:text-slate-100 dark:ring-white/10 dark:hover:bg-white/10"
              @click="uiStore.toggleTheme()"
            >
              {{ uiStore.theme === 'dark' ? 'Tema claro' : 'Tema oscuro' }}
            </button>
          </div>
        </header>

        <main class="mx-auto w-full max-w-6xl px-4 py-6">
          <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <!-- ES: Columna principal con form + lista.
                 EN: Main column with form + list. -->
            <section class="lg:col-span-8">
              <div class="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-white/5">
                <TaskForm
                  v-model="editingTask"
                  :submitting="loading"
                  @submit="handleFormSubmit"
                  @cancel="cancelEdit"
                />
              </div>

              <div class="mt-5 rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-white/5">
                <div class="flex flex-wrap items-center justify-between gap-3">
                  <TaskFilters v-model="currentFilter" />
                  <div class="text-sm text-slate-200">
                    <!-- ES: Contador simple. EN: Simple counter. -->
                    <span class="text-slate-700 dark:text-slate-200">Mostrando:</span>
                    <span class="font-extrabold text-yellow-600 dark:text-yellow-300">{{ filteredTasks.length }}</span>
                  </div>
                </div>

                <div
                  v-if="error"
                  class="mt-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200"
                >
                  <!-- ES: Error de API. EN: API error. -->
                  {{ error }}
                </div>

                <div
                  v-if="loading"
                  class="mt-4 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                >
                  <!-- ES: Estado loading. EN: Loading state. -->
                  Cargando...
                </div>

                <div
                  v-if="filteredTasks.length === 0 && !loading"
                  class="mt-4 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                >
                  <!-- ES: Empty state. EN: Empty state. -->
                  Aún no tienes tareas. Agrega una arriba.
                </div>

                <div v-else class="mt-4">
                  <div
                    v-if="!dragEnabled"
                    class="mb-3 rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                  >
                    <!-- ES: Aviso: reorder solo en ALL. EN: Notice: reorder only in ALL. -->
                    El reordenamiento (arrastrar y soltar) solo está disponible en el filtro "Todas".
                  </div>

                  <TaskList v-if="dragEnabled" v-model="listModel" :busy="loading">
                    <template #item="{ task }">
                      <TaskItem
                        :task="task"
                        :busy="loading"
                        @toggle="() => toggleCompleted(task)"
                        @edit="() => startEdit(task)"
                        @delete="() => removeTask(task)"
                      />
                    </template>
                  </TaskList>

                  <div v-else class="space-y-2">
                    <TaskItem
                      v-for="task in filteredTasks"
                      :key="task.id"
                      :task="task"
                      :busy="loading"
                      @toggle="() => toggleCompleted(task)"
                      @edit="() => startEdit(task)"
                      @delete="() => removeTask(task)"
                    />
                  </div>
                </div>
              </div>
            </section>

            <!-- ES: Panel derecho (stats).
                 EN: Right panel (stats). -->
            <aside class="lg:col-span-4">
              <div class="rounded-2xl border border-white/10 bg-yellow-300 p-5 text-slate-950 shadow-sm">
                <div class="text-sm font-extrabold">Hoy</div>
                <div class="mt-1 text-xs opacity-80">
                  <!-- ES: Fecha simple. EN: Simple date. -->
                  {{ new Date().toLocaleDateString() }}
                </div>

                <div class="mt-4 grid grid-cols-2 gap-3">
                  <div class="rounded-xl bg-slate-950 p-3 text-yellow-300">
                    <div class="text-xs opacity-80">Total</div>
                    <div class="text-2xl font-extrabold">{{ tasksStore.tasks.length }}</div>
                  </div>
                  <div class="rounded-xl bg-slate-950 p-3 text-yellow-300">
                    <div class="text-xs opacity-80">Pend.</div>
                    <div class="text-2xl font-extrabold">{{ tasksStore.tasks.filter((t) => !t.completed).length }}</div>
                  </div>
                </div>

                <div class="mt-4 rounded-xl bg-white/30 p-3 text-sm">
                  <!-- ES: Mensaje de motivación. EN: Motivation text. -->
                  Dale, hoy la rompes: termina al menos 1 tarea.
                </div>
              </div>

              <div class="mt-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-white/5">
                <div class="text-sm font-extrabold text-yellow-600 dark:text-yellow-300">Tips</div>
                <ul class="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-200">
                  <li>
                    <span class="text-yellow-300">-</span>
                    Usa “Todas” para reordenar con drag-and-drop.
                  </li>
                  <li>
                    <span class="text-yellow-300">-</span>
                    En móvil abre el menú para cambiar filtros.
                  </li>
                  <li>
                    <span class="text-yellow-300">-</span>
                    El tema claro/oscuro se guarda automáticamente.
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        </main>
      </div>
    </div>
  </div>
 </template>

 <style scoped>
 /* ES: Línea/acento estilo Wolverine (amarillo + azul) para el header.
    EN: Wolverine-style accent line (yellow + blue) for the header. */
 .wolverine-header {
   position: relative;
 }

 .wolverine-header::before {
   content: '';
   position: absolute;
   left: 16px;
   right: 16px;
   top: -1px;
   height: 4px;
   border-top-left-radius: 16px;
   border-top-right-radius: 16px;
   background: linear-gradient(90deg, #0f172a 0%, #334155 45%, #facc15 100%);
   opacity: 0.95;
 }
 </style>
