// ES: Importamos `createApp` para inicializar la aplicación Vue.
// EN: Import `createApp` to bootstrap the Vue application.
import { createApp } from 'vue'
// ES: Importamos Pinia para estado centralizado.
// EN: Import Pinia for centralized state management.
import { createPinia } from 'pinia'
// ES: Importamos Tailwind + estilos globales.
// EN: Import Tailwind + global styles.
import './style.css'
// ES: Importamos el componente raíz.
// EN: Import the root component.
import App from './App.vue'

// ES: Creamos la app.
// EN: Create the app.
const app = createApp(App)
// ES: Registramos Pinia.
// EN: Register Pinia.
app.use(createPinia())
// ES: Montamos la app en el elemento `#app`.
// EN: Mount the app on the `#app` element.
app.mount('#app')
