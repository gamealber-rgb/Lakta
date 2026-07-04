/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['IBM Plex Sans Arabic', 'sans-serif'],
      },
      colors: {
        brand: {
          DEFAULT: '#16a34a',
          hover: '#15803d',
          light: '#dcfce7',
          muted: '#f0fdf4',
        },
        sidebar: {
          DEFAULT: '#0f172a',
          surface: '#1e293b',
          border: '#334155',
          text: '#94a3b8',
          active: '#16a34a',
        },
        content: {
          bg: '#f8fafc',
        },
      },
      boxShadow: {
        card: '0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.06)',
      },
      keyframes: {
        'slide-in': {
          from: { transform: 'translateX(-100%)', opacity: '0' },
          to: { transform: 'translateX(0)', opacity: '1' },
        },
      },
      animation: {
        'slide-in': 'slide-in 0.25s ease-out',
      },
    },
  },
  plugins: [],
};
