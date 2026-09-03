/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#EEF8F9',
          100: '#C5EBED',
          200: '#8AD8DB',
          300: '#3BBFC5',
          400: '#00A3AB',
          500: '#007C84',
          600: '#00555A',
          700: '#003F44',
          800: '#002A2D',
          900: '#001518',
        },
        accent: {
          50:  '#FFF8E6',
          100: '#FFEFC3',
          200: '#FFE087',
          300: '#FFD167',
          400: '#FFC94B',
          500: '#FFB81A',
          600: '#E09A00',
          700: '#B87D00',
          800: '#8C5E00',
          900: '#5F3F00',
        },
        ink: '#0E1B1C',
        paper: '#FAF8F3',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        display: ['Archivo', '"IBM Plex Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
