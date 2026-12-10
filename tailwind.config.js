/** @type {import('tailwindcss').Config} */
// Colours are CSS variables (see index.css) so the "High contrast" setting can
// deepen them at runtime without a second stylesheet.
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: v('brand'),
          deep: v('brand-deep'),
        },
        blush: v('blush'),
        ink: v('ink'),
        muted: v('muted'),
        cream: v('cream'),
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 30px -12px rgba(214, 34, 108, 0.18)',
      },
    },
  },
  plugins: [],
}
