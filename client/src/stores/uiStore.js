// ES: Store de UI (tema light/dark) usando Pinia.
// EN: UI store (light/dark theme) using Pinia.

import { defineStore } from 'pinia'

export const useUiStore = defineStore('ui', {
  // ES: Estado de UI.
  // EN: UI state.
  state: () => ({
    // ES: `theme` controla el modo visual.
    // EN: `theme` controls the visual mode.
    theme: 'light',
  }),

  actions: {
    // ES: Inicializa el tema desde localStorage.
    // EN: Initialize theme from localStorage.
    initTheme() {
      const saved = window.localStorage.getItem('theme')
      const theme = saved === 'dark' ? 'dark' : 'light'
      this.setTheme(theme)
    },

    // ES: Aplica el tema y lo persiste.
    // EN: Apply the theme and persist it.
    setTheme(theme) {
      this.theme = theme === 'dark' ? 'dark' : 'light'

      // ES: Tailwind darkMode=class usa la clase `dark` en <html>.
      // EN: Tailwind darkMode=class uses the `dark` class on <html>.
      document.documentElement.classList.toggle('dark', this.theme === 'dark')

      // ES/EN: Persistimos.
      window.localStorage.setItem('theme', this.theme)
    },

    // ES: Alterna entre light y dark.
    // EN: Toggle between light and dark.
    toggleTheme() {
      this.setTheme(this.theme === 'dark' ? 'light' : 'dark')
    },
  },
})
