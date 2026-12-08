/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        loom: {
          navy: '#16213E',
          'navy-light': '#24345D',
          copper: '#B85D3B',
          'copper-dark': '#9A482A',
          gold: '#C9A24D',
          ivory: '#FAF8F5',
          sand: '#F2EDE4',
          stone: '#E5DDD0',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Noto Sans Kannada"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Kannada"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
