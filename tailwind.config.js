/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        midnight: {
          DEFAULT: '#171B4D',
          light: '#23286B',
          dark: '#0F1238',
        },
        primary: {
          50: '#EEF0FF',
          100: '#DDE1FF',
          200: '#C2C8FF',
          300: '#99A3FF',
          400: '#6D7AF5',
          500: '#4657E8',
          600: '#3846D4',
          700: '#2C37B5',
          800: '#242C91',
          900: '#171B4D',
          950: '#0F1238',
        },
        cyan: {
          brand: '#26C6DA',
        },
        amber: {
          brand: '#FFB547',
        },
        ink: {
          DEFAULT: '#171A2E',
          muted: '#72758C',
        },
        canvas: '#F7F8FC',
        lavender: '#EEF0FF',
        surface: {
          DEFAULT: '#FFFFFF',
          50: '#F7F8FC',
          100: '#EEF0FF',
          200: '#E2E6F3',
          800: '#1E235E',
          850: '#171B4D',
          900: '#12153D',
          950: '#0B0D29',
        },
        accent: {
          DEFAULT: '#26C6DA',
          light: '#5CE1E6',
          dark: '#0097A7',
        },
        success: '#18B77A',
        warning: '#F4A62A',
        danger: '#EF5365',
        info: '#26C6DA',
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(135deg, #171B4D 0%, #242C91 55%, #171B4D 100%)',
        'shimmer': 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.6) 50%, transparent 100%)',
      },
      animation: {
        'shimmer': 'shimmer 2s infinite',
        'fade-in': 'fadeIn 0.25s ease-out',
        'slide-up': 'slideUp 0.35s ease-out',
        'slide-down': 'slideDown 0.25s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      boxShadow: {
        'soft': '0 2px 10px -2px rgba(23, 27, 77, 0.06), 0 1px 3px rgba(23, 27, 77, 0.04)',
        'card': '0 4px 20px -4px rgba(23, 27, 77, 0.08), 0 1px 4px rgba(23, 27, 77, 0.04)',
        'card-hover': '0 14px 30px -8px rgba(70, 87, 232, 0.16), 0 4px 12px rgba(23, 27, 77, 0.06)',
        'glow': '0 8px 24px -4px rgba(70, 87, 232, 0.35)',
        'glow-lg': '0 16px 40px -8px rgba(70, 87, 232, 0.28)',
        'glass': '0 16px 40px -8px rgba(23, 27, 77, 0.18)',
      },
    },
  },
  plugins: [],
}
