import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0A0F1E',
          50: '#e8eaf2',
          100: '#c5cad9',
          200: '#9fa8be',
          300: '#7886a3',
          400: '#5a6b8f',
          500: '#3c507b',
          600: '#2d3d6a',
          700: '#1e2a55',
          800: '#111830',
          900: '#0A0F1E',
        },
        gold: {
          DEFAULT: '#C9A84C',
          50: '#fdf8ed',
          100: '#f8edcb',
          200: '#f0d887',
          300: '#e8c44e',
          400: '#C9A84C',
          500: '#b4902f',
          600: '#967623',
          700: '#785c1a',
          800: '#5a4413',
          900: '#3d2e0d',
        },
        cream: {
          DEFAULT: '#F5F0E8',
          50: '#fefdfb',
          100: '#fdfaf5',
          200: '#F5F0E8',
          300: '#ede6d8',
          400: '#e0d6c4',
          500: '#cec0a5',
          600: '#b8a37e',
          700: '#9a8260',
          800: '#7a6448',
          900: '#5c4a34',
        }
      },
      fontFamily: {
        playfair: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-hero': 'linear-gradient(135deg, #0A0F1E 0%, #1a2240 50%, #0d1628 100%)',
        'gradient-gold': 'linear-gradient(135deg, #C9A84C 0%, #e8c44e 50%, #b4902f 100%)',
        'gradient-card': 'linear-gradient(180deg, transparent 40%, rgba(10,15,30,0.9) 100%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'scale-in': 'scaleIn 0.3s ease-out',
        'spin-slow': 'spin 3s linear infinite',
        'pulse-gold': 'pulseGold 2s ease-in-out infinite',
        'marquee': 'marquee 30s linear infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { transform: 'translateY(20px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        slideDown: { '0%': { transform: 'translateY(-10px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        scaleIn: { '0%': { transform: 'scale(0.95)', opacity: '0' }, '100%': { transform: 'scale(1)', opacity: '1' } },
        pulseGold: { '0%, 100%': { boxShadow: '0 0 0 0 rgba(201,168,76,0.4)' }, '50%': { boxShadow: '0 0 0 8px rgba(201,168,76,0)' } },
        marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
      },
      boxShadow: {
        'gold': '0 4px 20px rgba(201,168,76,0.25)',
        'gold-lg': '0 8px 40px rgba(201,168,76,0.35)',
        'navy': '0 4px 20px rgba(10,15,30,0.3)',
        'card': '0 4px 24px rgba(0,0,0,0.08)',
        'card-hover': '0 8px 40px rgba(0,0,0,0.16)',
      },
      borderRadius: { 'xl': '1rem', '2xl': '1.5rem', '3xl': '2rem' },
      screens: { 'xs': '480px' }
    }
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ]
}

export default config
