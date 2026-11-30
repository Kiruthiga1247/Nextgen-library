/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: {
        ivory: '#F8F5EF',
        forest: {
          DEFAULT: '#254D3A',
          light: '#31634B',
          dark: '#1B3A2B',
        },
        terracotta: {
          DEFAULT: '#C8754D',
          light: '#D98E6A',
          dark: '#AD5E38',
        },
        ink: {
          DEFAULT: '#252923',
          muted: '#77766F',
        },
        sand: '#E9E3D9',
        primary: {
          50: '#F1F6F3',
          100: '#DCE9E1',
          200: '#B9D3C4',
          300: '#8EB6A0',
          400: '#5F9378',
          500: '#254D3A',
          600: '#204332',
          700: '#1A3628',
          800: '#14291F',
          900: '#0E1D16',
        },
        accent: {
          DEFAULT: '#C8754D',
          light: '#D98E6A',
          dark: '#AD5E38',
        },
        success: '#254D3A',
        warning: '#B7791F',
        danger: '#B8423E',
      },
      animation: {
        'fade-in': 'fadeIn 0.25s ease-out',
        'slide-up': 'slideUp 0.35s ease-out',
        'slide-down': 'slideDown 0.25s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      boxShadow: {
        'soft': '0 1px 3px rgba(37, 41, 35, 0.05), 0 1px 2px rgba(37, 41, 35, 0.03)',
        'card': '0 4px 16px -4px rgba(37, 41, 35, 0.07), 0 1px 3px rgba(37, 41, 35, 0.04)',
        'card-hover': '0 12px 28px -8px rgba(37, 77, 58, 0.14), 0 4px 10px rgba(37, 41, 35, 0.05)',
        'glass': '0 16px 40px -10px rgba(37, 41, 35, 0.16)',
      },
    },
  },
  plugins: [],
}
