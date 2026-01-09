/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: 'var(--color-bg-primary)',
        text: 'var(--color-text-primary)',
        surface: 'var(--color-surface)',
        'surface-border': 'var(--color-surface-border)',
      }
    },
  },
  plugins: [],
}
