/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Base Background
        'background': '#f2f3f4', // Off-white, neutral
        // Orb Accent Colors
        'orb-indigo': '#9c43fe', // Indigo (from orb)
        'orb-cyan': '#4cc2e9', // Cyan (from orb)
        'orb-blue': '#1014a0', // Deep blue (from orb)
        // Primary/Accent
        primary: {
          DEFAULT: '#1014a0',
          50:  '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#1014a0', // Deep blue (orb, original)
          600: '#3730a3',
          700: '#312e81',
          800: '#1e1b4b',
          900: '#111827',
        },
        'accent': '#9c43fe', // Indigo (orb)
        // Text
        'text-primary': '#1a202c',
        'text-secondary': '#4a5568',
        // Status
        'success': '#38a169',
        'warning': '#d69e2e',
        'error': '#e53e3e',
        // Secondary Palette
        secondary: {
          50:  '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
          300: '#d1d5db',
          400: '#9ca3af',
          500: '#6b7280',
          600: '#4b5563',
          700: '#374151',
          800: '#1f2937',
          900: '#111827',
        },
      },
      fontFamily: {
        'headline': ['Poppins', 'system-ui', 'sans-serif'],
        'body': ['Inter', 'system-ui', 'sans-serif'],
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '1' }],
        '6xl': ['3.75rem', { lineHeight: '1' }],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
        '144': '36rem',
      },
      borderRadius: {
        'xl': '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        'soft': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        'elevated': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'brand': '0 4px 16px rgba(26, 54, 93, 0.08)',
        'brand-lg': '0 10px 25px rgba(26, 54, 93, 0.15)',
        'accent': '0 4px 12px rgba(255, 107, 107, 0.3)',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.18)',
        'glow-rotate': '0 0 16px 4px #9c43fe, 0 0 32px 8px #4cc2e9',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'pulse-soft': 'pulseSoft 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-rotate': 'glowRotate 2s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
        glowRotate: {
          '0%': { boxShadow: '0 0 16px 4px #9c43fe, 0 0 32px 8px #4cc2e9' },
          '100%': { boxShadow: '0 0 32px 8px #4cc2e9, 0 0 16px 4px #9c43fe' },
        },
      },
      transitionTimingFunction: {
        'ease-brand': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      backdropBlur: {
        'light': '8px',
        'glass': '16px',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}