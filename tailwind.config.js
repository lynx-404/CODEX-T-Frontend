/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#0a0b0e',
        surface: '#111318',
        'surface-2': '#1a1d24',
        accent: '#f5a623',
        'accent-dim': '#c47d0e',
        'text-primary': '#e8eaf0',
        'text-secondary': '#7a8090',
        danger: '#e84040',
        success: '#4caf7d',
      },
      fontFamily: {
        display: ['Rajdhani', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
