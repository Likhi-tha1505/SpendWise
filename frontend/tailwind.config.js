/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0B1020',
        sidebar: '#10172A',
        card: '#151E32',
        elevated: '#1B2740',
        border: '#28344B',
        accent: {
          DEFAULT: '#8B7CF6',
          hover: '#7C6AE6',
          muted: 'rgba(139, 124, 246, 0.12)',
        },
        secondary: {
          DEFAULT: '#5B8DEF',
          hover: '#4A7CE0',
          muted: 'rgba(91, 141, 239, 0.12)',
        },
        success: {
          DEFAULT: '#35B889',
          muted: 'rgba(53, 184, 137, 0.12)',
        },
        danger: {
          DEFAULT: '#E46D78',
          muted: 'rgba(228, 109, 120, 0.12)',
        },
        warning: {
          DEFAULT: '#E5B567',
          muted: 'rgba(229, 181, 103, 0.12)',
        },
        primaryText: '#F1F5F9',
        secondaryText: '#94A3B8',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        fintech: '0 1px 3px 0 rgba(0, 0, 0, 0.3), 0 1px 2px -1px rgba(0, 0, 0, 0.3)',
        card: '0 4px 6px -1px rgba(0, 0, 0, 0.2), 0 2px 4px -2px rgba(0, 0, 0, 0.2)',
        dropdown: '0 10px 15px -3px rgba(0, 0, 0, 0.4), 0 4px 6px -4px rgba(0, 0, 0, 0.4)',
      },
    },
  },
  plugins: [],
}
