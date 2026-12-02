/**
 * CartGuard design tokens: "Premium Tactile Neumorphism".
 * Every colour, radius and shadow used by the UI is defined here once.
 */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        page: 'rgb(var(--cg-page) / <alpha-value>)',
        surface: 'rgb(var(--cg-surface) / <alpha-value>)',
        well: 'rgb(var(--cg-well) / <alpha-value>)',
        navy: {
          DEFAULT: 'rgb(var(--cg-navy) / <alpha-value>)',
          2: 'rgb(var(--cg-navy-2) / <alpha-value>)',
          3: 'rgb(var(--cg-navy-3) / <alpha-value>)',
        },
        ink: 'rgb(var(--cg-ink) / <alpha-value>)',
        'ink-2': 'rgb(var(--cg-ink-2) / <alpha-value>)',
        'ink-3': 'rgb(var(--cg-ink-3) / <alpha-value>)',
        accent: {
          DEFAULT: 'rgb(var(--cg-accent) / <alpha-value>)',
          hover: 'rgb(var(--cg-accent-hover) / <alpha-value>)',
          solid: 'rgb(var(--cg-accent-solid) / <alpha-value>)',
        },
        success: 'rgb(var(--cg-success) / <alpha-value>)',
        'success-solid': 'rgb(var(--cg-success-solid) / <alpha-value>)',
        warning: 'rgb(var(--cg-warning) / <alpha-value>)',
        danger: 'rgb(var(--cg-danger) / <alpha-value>)',
        'danger-solid': 'rgb(var(--cg-danger-solid) / <alpha-value>)',
        'success-ink': 'rgb(var(--cg-success-ink) / <alpha-value>)',
        'warning-ink': 'rgb(var(--cg-warning-ink) / <alpha-value>)',
        'danger-ink': 'rgb(var(--cg-danger-ink) / <alpha-value>)',
      },
      borderRadius: {
        card: '24px',
        ctl: '16px',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'ui-sans-serif', 'sans-serif'],
        body: ['"DM Sans"', 'ui-sans-serif', 'sans-serif'],
      },
      boxShadow: {
        raised: 'var(--cg-shadow-raised)',
        'raised-lg': 'var(--cg-shadow-raised-lg)',
        'raised-sm': 'var(--cg-shadow-raised-sm)',
        'raised-xs': 'var(--cg-shadow-raised-xs)',
        inset: 'var(--cg-shadow-inset)',
        'inset-sm': 'var(--cg-shadow-inset-sm)',
        accent: 'var(--cg-shadow-accent)',
        'accent-lg': 'var(--cg-shadow-accent-lg)',
        pill: 'var(--cg-shadow-pill)',
        'accent-pressed': 'var(--cg-shadow-accent-pressed)',
      },
      borderColor: {
        DEFAULT: 'rgb(var(--cg-border, 229 231 235) / <alpha-value>)',
      },
      keyframes: {
        spin: { to: { transform: 'rotate(360deg)' } },
        'dot-bounce': { '0%, 80%, 100%': { transform: 'translateY(0)', opacity: '0.45' }, '40%': { transform: 'translateY(-3px)', opacity: '1' } },
        pop: { '0%': { transform: 'scale(0.8)', opacity: '0' }, '60%': { transform: 'scale(1.06)', opacity: '1' }, '100%': { transform: 'scale(1)' } },
        shake: { '0%, 100%': { transform: 'translateX(0)' }, '25%': { transform: 'translateX(-4px)' }, '75%': { transform: 'translateX(4px)' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
      },
      animation: {
        'dot-bounce': 'dot-bounce 1s ease-in-out infinite',
        pop: 'pop 0.32s ease-out both',
        shake: 'shake 0.36s ease-in-out',
      },
    },
  },
  plugins: [],
}
