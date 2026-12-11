/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f7ff',
          100: '#e0efff',
          200: '#c7e0ff',
          300: '#a8d5ff',
          400: '#76b8ff',
          500: '#1e40af',
          600: '#1e3a8a',
          700: '#1e3a8a',
          800: '#0c2340',
          900: '#051421',
        },
        secondary: '#10b981',
        danger: '#ef4444',
        warning: '#f59e0b',
        success: '#10b981',
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #1e40af 0%, #0c2340 100%)',
        'gradient-primary-light': 'linear-gradient(135deg, #e0efff 0%, #f0f7ff 100%)',
      },
      backdropFilter: {
        'glass': 'blur(10px)',
      },
      borderRadius: {
        'glass': '20px',
      },
    },
  },
  plugins: [],
}
