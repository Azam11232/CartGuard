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
        page: '#EDF2F8', // application background
        surface: '#F5F8FC', // raised surfaces
        well: '#E6ECF4', // recessed surfaces
        navy: { DEFAULT: '#1B2942', 2: '#22344F', 3: '#2B4066' }, // sidebar family
        ink: '#17243A',
        'ink-2': '#63738A',
        'ink-3': '#4A5A72',
        accent: { DEFAULT: '#4263DF', hover: '#3454CB' },
        success: '#168765',
        warning: '#C68B29',
        danger: '#CE5260',
        'success-ink': '#127556',
        'warning-ink': '#8F6414',
        'danger-ink': '#B23B49',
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
        // Raised: dual shadow plus a hairline highlight that separates the surface from the page
        raised: '-6px -6px 14px rgba(255,255,255,0.95), 7px 7px 18px rgba(147,163,186,0.34), inset 0 0 0 1px rgba(255,255,255,0.7)',
        'raised-lg': '-8px -8px 18px rgba(255,255,255,0.98), 10px 10px 24px rgba(147,163,186,0.4), inset 0 0 0 1px rgba(255,255,255,0.8)',
        'raised-sm': '-4px -4px 10px rgba(255,255,255,0.95), 5px 5px 12px rgba(147,163,186,0.32), inset 0 0 0 1px rgba(255,255,255,0.65)',
        'raised-xs': '-2px -2px 6px rgba(255,255,255,0.95), 3px 3px 7px rgba(147,163,186,0.3)',
        inset: 'inset 4px 4px 9px rgba(147,163,186,0.32), inset -4px -4px 9px rgba(255,255,255,0.9)',
        'inset-sm': 'inset 2px 2px 5px rgba(147,163,186,0.32), inset -2px -2px 5px rgba(255,255,255,0.9)',
        accent: '5px 6px 14px rgba(66,99,223,0.38), -3px -3px 9px rgba(255,255,255,0.9), inset 0 1px 0 rgba(255,255,255,0.22)',
        'accent-lg': '6px 9px 20px rgba(66,99,223,0.46), -3px -3px 9px rgba(255,255,255,0.95), inset 0 1px 0 rgba(255,255,255,0.28)',
        pill: '0 8px 18px -8px rgba(66,99,223,0.7), 0 0 0 1px rgba(143,166,255,0.28), inset 0 1px 0 rgba(255,255,255,0.24), inset 0 -2px 0 rgba(15,30,100,0.22)',
        'accent-pressed': 'inset 3px 3px 7px rgba(18,38,120,0.5), inset -2px -2px 5px rgba(120,150,245,0.45)',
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
