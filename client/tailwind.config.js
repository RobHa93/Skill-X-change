/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Salbei – Hauptfarbe (harmoniert mit dem grünen Logo)
        primary: {
          50:  '#F2F5EF',
          100: '#E3EADD',
          200: '#C9D6BF',
          300: '#A9BD9C',
          400: '#88A07A',
          500: '#6D8660',
          600: '#576D50',
          700: '#455841',
          800: '#344233',
          900: '#222C22',
        },
        // Pfirsich / Terrakotta – warmer Akzent
        accent: {
          50:  '#FFF6F2',
          100: '#FFE9E0',
          200: '#FDD5C5',
          300: '#FBBFA9',
          400: '#F4A386',
          500: '#E8845F',
          600: '#CD6640',
          700: '#A54F30',
          800: '#7A3B25',
          900: '#4F2718',
        },
        sun: '#F8B92B',
        ink: '#1E2820',
        paper: '#F6F3EC',
        cream: '#FBF9F4',
      },
      fontFamily: {
        sans: ['"Figtree Variable"', 'system-ui', 'sans-serif'],
        display: ['"Fraunces Variable"', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(52, 66, 51, 0.04), 0 8px 24px -6px rgba(52, 66, 51, 0.12)',
        lift: '0 2px 4px rgba(52, 66, 51, 0.05), 0 24px 48px -12px rgba(52, 66, 51, 0.22)',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
        spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.85) translateY(12px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        'image-in': {
          '0%': { opacity: '0', transform: 'translateY(40px) scale(0.96)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        drift: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '33%': { transform: 'translate(30px, -20px) scale(1.05)' },
          '66%': { transform: 'translate(-20px, 15px) scale(0.97)' },
        },
        draw: {
          '0%': { strokeDashoffset: '1' },
          '100%': { strokeDashoffset: '0' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.9s cubic-bezier(0.16, 1, 0.3, 1) both',
        'pop-in': 'pop-in 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) both',
        'image-in': 'image-in 1.2s cubic-bezier(0.16, 1, 0.3, 1) both',
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'float 9s ease-in-out infinite',
        drift: 'drift 18s ease-in-out infinite',
        draw: 'draw 1.4s cubic-bezier(0.65, 0, 0.35, 1) both',
      },
    },
  },
  plugins: [],
}
