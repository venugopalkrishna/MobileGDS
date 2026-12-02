/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: 'var(--brand-soft, #f7fee7)',
          100: 'var(--brand-tint, #ecfccb)',
          200: 'var(--brand-border, #d9f99d)',
          400: 'var(--brand-accent, #84cc16)',
          500: 'var(--brand-accent, #84cc16)',
          600: 'var(--brand-primary, #65a30d)',
          700: 'var(--brand-text, #4d7c0f)',
        },
        surface: {
          light: '#f8faf5',
          card: '#ffffff',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(101, 163, 13, 0.06)',
        glow: '0 0 25px -5px rgba(101, 163, 13, 0.25)',
        premium: '0 10px 30px -5px rgba(15, 23, 42, 0.05), 0 4px 10px -6px rgba(15, 23, 42, 0.02)',
      },
    },
  },
  plugins: [],
};
