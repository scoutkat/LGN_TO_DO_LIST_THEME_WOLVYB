import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  // ES: Proxy en desarrollo: permite llamar `/api/*` desde el frontend.
  // EN: Dev proxy: allows calling `/api/*` from the frontend.
  server: {
    proxy: {
      // ES: Redirige cualquier request que empiece por `/api` al backend.
      // EN: Redirect any request starting with `/api` to the backend.
      '/api': {
        target: 'http://localhost:5175',
        changeOrigin: true,
      },
    },
  },
})
