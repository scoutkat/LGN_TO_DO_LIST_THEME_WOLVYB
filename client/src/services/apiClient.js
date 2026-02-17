// ES: Cliente HTTP centralizado basado en axios.
// EN: Centralized HTTP client based on axios.

import axios from 'axios'

// ES: Creamos una instancia de axios para reutilizar configuración.
// EN: Create an axios instance to reuse configuration.
export const apiClient = axios.create({
  // ES: Usamos baseURL vacía para aprovechar el proxy de Vite (`/api` -> backend).
  // EN: Use an empty baseURL to rely on Vite proxy (`/api` -> backend).
  baseURL: '',
  // ES: Timeout razonable para detectar errores rápido.
  // EN: Reasonable timeout to fail fast.
  timeout: 15000,
})
