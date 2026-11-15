/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'guardian': {
          950: '#060a12',
          900: '#0a0f1a',
          800: '#0f1629',
          700: '#1a2440',
          600: '#1e2d4f',
          500: '#243460',
          accent: '#00d4ff',
          green: '#00ff88',
          red: '#ff4444',
          yellow: '#ffaa00',
          orange: '#ff6600'
        }
      }
    },
  },
  plugins: [],
}
