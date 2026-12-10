/** @type {import('tailwindcss').Config} */
// Tokens taken from the team's Figma file (NATAL DIARY → Final UI).
// Colours are CSS variables (see index.css) so the "High contrast" setting can
// deepen them at runtime.
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Onboarding / auth palette
        brand: { DEFAULT: v('brand'), deep: v('brand-deep') },
        ink: v('ink'),
        muted: v('muted'),
        line: v('line'),
        // App palette
        rose: { DEFAULT: v('rose'), dark: v('rose-dark') },
        coal: v('coal'),
        slate: v('slate'),
        edge: v('edge'),
        blush: v('blush'),
        petal: v('petal'),
        page: v('page'),
        cream: v('cream'),
      },
      fontFamily: {
        serif: ['Lora', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
