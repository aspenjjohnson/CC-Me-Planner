/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'media',
  theme: {
    extend: {
      colors: {
        background: {
          light: '#F8FAFC',
          dark: '#0B1220',
        },

        brand: {
          navy: '#0F172A',
          teal: '#0F766E',
          tealBright: '#14B8A6',
          gold: '#F2B84B',
        },

        // Preserve these aliases so existing classes do not break.
        primary: '#0F766E',
        secondary: '#0F172A',
        accent: '#F2B84B',
      },
    },
  },
  plugins: [],
}