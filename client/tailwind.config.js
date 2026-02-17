/** @type {import('tailwindcss').Config} */
export default {
  // ES: Activamos dark mode por clase (usaremos `document.documentElement.classList`).
  // EN: Enable class-based dark mode (we will use `document.documentElement.classList`).
  darkMode: "class",
  // ES: Indicamos dónde Tailwind debe buscar clases para generar CSS.
  // EN: Tell Tailwind where to scan for class names to generate CSS.
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [],
}
