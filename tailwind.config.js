/** @type {import('tailwindcss').Config} */
// Colours are CSS variables from src/theme/tokens.css, so a new look changes that one file.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: 'var(--paper)', card: 'var(--card)', ink: 'var(--ink)', muted: 'var(--muted)', line: 'var(--line)',
        edge: 'var(--edge)', accent: 'var(--accent)', 'accent-soft': 'var(--accent-soft)', 'on-accent': 'var(--on-accent)',
        link: 'var(--link)', ring: 'var(--ring)',
      },
    },
  },
  plugins: [],
};
