/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary Colors
        'primary': '#1a365d', // Deep navy (primary) - blue-900
        'primary-50': '#f0f9ff', // Light blue (50-level shade) - blue-50
        'primary-100': '#e0f2fe', // Light blue (100-level shade) - blue-100
        'primary-500': '#0ea5e9', // Medium blue (500-level shade) - blue-500
        'primary-600': '#0284c7', // Medium dark blue (600-level shade) - blue-600
        'primary-700': '#0369a1', // Dark blue (700-level shade) - blue-700
        'primary-800': '#075985', // Darker blue (800-level shade) - blue-800
        
        // Secondary Colors
        'secondary': '#2d3748', // Dark gray (secondary) - gray-700
        'secondary-50': '#f9fafb', // Light gray (50-level shade) - gray-50
        'secondary-100': '#f3f4f6', // Light gray (100-level shade) - gray-100
        'secondary-200': '#e5e7eb', // Light gray (200-level shade) - gray-200
        'secondary-300': '#d1d5db', // Light gray (300-level shade) - gray-300
        'secondary-400': '#9ca3af', // Medium gray (400-level shade) - gray-400
        'secondary-500': '#6b7280', // Medium gray (500-level shade) - gray-500
        'secondary-600': '#4b5563', // Medium dark gray (600-level shade) - gray-600
        
        // Accent Colors
        'accent': '#ff6b6b', // Warm coral (accent) - red-400
        'accent-50': '#fef2f2', // Light red (50-level shade) - red-50
        'accent-100': '#fee2e2', // Light red (100-level shade) - red-100
        'accent-200': '#fecaca', // Light red (200-level shade) - red-200
        'accent-500': '#ef4444', // Medium red (500-level shade) - red-500
        'accent-600': '#dc2626', // Medium dark red (600-level shade) - red-600
        'accent-700': '#b91c1c', // Dark red (700-level shade) - red-700
        
        // Background Colors
        'background': '#ffffff', // Pure white (background) - white
        'surface': '#f7fafc', // Light gray (surface) - gray-50
        'surface-100': '#f8fafc', // Soft white (surface-100) - slate-50
        
        // Text Colors
        'text-primary': '#1a202c', // Dark charcoal (text-primary) - gray-900
        'text-secondary': '#4a5568', // Medium gray (text-secondary) - gray-600
        'text-tertiary': '#718096', // Light gray (text-tertiary) - gray-500
        
        // Status Colors
        'success': '#38a169', // Success green (success) - green-600
        'success-50': '#f0fff4', // Light green (50-level shade) - green-50
        'success-100': '#c6f6d5', // Light green (100-level shade) - green-100
        'success-500': '#48bb78', // Medium green (500-level shade) - green-500
        
        'warning': '#d69e2e', // Warning yellow (warning) - yellow-600
        'warning-50': '#fffbeb', // Light yellow (50-level shade) - yellow-50
        'warning-100': '#fef3c7', // Light yellow (100-level shade) - yellow-100
        'warning-500': '#f59e0b', // Medium yellow (500-level shade) - yellow-500
        
        'error': '#e53e3e', // Error red (error) - red-600
        'error-50': '#fef2f2', // Light red (50-level shade) - red-50
        'error-100': '#fee2e2', // Light red (100-level shade) - red-100
        'error-500': '#ef4444', // Medium red (500-level shade) - red-500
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
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'pulse-soft': 'pulseSoft 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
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
      },
      transitionTimingFunction: {
        'ease-brand': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      backdropBlur: {
        'light': '8px',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}