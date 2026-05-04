import type { Config } from 'tailwindcss'

const config: Config = {
  // Usa data-theme="dark" como el prototipo, no la clase .dark de Tailwind
  darkMode: ['selector', '[data-theme="dark"]'],
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Fondos
        bg: 'var(--bg)',
        'bg-elev': 'var(--bg-elev)',
        'bg-sunken': 'var(--bg-sunken)',
        'bg-hover': 'var(--bg-hover)',
        // Bordes
        line: 'var(--line)',
        'line-strong': 'var(--line-strong)',
        // Texto
        text: 'var(--text)',
        'text-muted': 'var(--text-muted)',
        'text-dim': 'var(--text-dim)',
        // Acento (azul primario)
        accent: 'var(--accent)',
        'accent-soft': 'var(--accent-soft)',
        'accent-text': 'var(--accent-text)',
        // Estado ok (verde)
        ok: 'var(--ok)',
        'ok-soft': 'var(--ok-soft)',
        'ok-text': 'var(--ok-text)',
        // Estado warn (ámbar)
        warn: 'var(--warn)',
        'warn-soft': 'var(--warn-soft)',
        'warn-text': 'var(--warn-text)',
        // Estado crit (rojo)
        crit: 'var(--crit)',
        'crit-soft': 'var(--crit-soft)',
        'crit-text': 'var(--crit-text)',
        // Sin asignar (violeta)
        violet: 'var(--violet)',
        'violet-soft': 'var(--violet-soft)',
        'violet-text': 'var(--violet-text)',
        // Tag neutral
        tag: 'var(--neutral-tag)',
        'tag-soft': 'var(--neutral-tag-soft)',
      },
      fontFamily: {
        ui: ['var(--ff-ui)'],
        mono: ['var(--ff-mono)'],
      },
      fontSize: {
        '2xs': ['10px', { lineHeight: '1.4' }],
        xs: ['11px', { lineHeight: '1.4' }],
        sm: ['11.5px', { lineHeight: '1.4' }],
        base: ['12.5px', { lineHeight: '1.5' }],
        md: ['13px', { lineHeight: '1.5' }],
        lg: ['14px', { lineHeight: '1.5' }],
        xl: ['16px', { lineHeight: '1.4' }],
        '2xl': ['20px', { lineHeight: '1.3' }],
        '3xl': ['24px', { lineHeight: '1.2' }],
      },
      borderRadius: {
        xs: 'var(--radius-xs)',
        sm: 'var(--radius-sm)',
        DEFAULT: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
      },
      boxShadow: {
        1: 'var(--shadow-1)',
        2: 'var(--shadow-2)',
      },
      spacing: {
        'pad-x': 'var(--pad-x)',
        'pad-y': 'var(--pad-y)',
        gap: 'var(--gap)',
        'row-h': 'var(--row-h)',
      },
      height: {
        'row': 'var(--row-h)',
        'topbar': '44px',
      },
      width: {
        'sidebar': '220px',
      },
      keyframes: {
        pulse: {
          '0%, 100%': { opacity: '1', boxShadow: '0 0 0 0 var(--ok)' },
          '50%': { opacity: '0.6', boxShadow: '0 0 0 4px transparent' },
        },
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
      },
      animation: {
        'live-dot': 'pulse 2s ease-in-out infinite',
        'fade-in': 'fade-in 0.15s ease-out',
        'slide-in-right': 'slide-in-right 0.2s ease-out',
      },
    },
  },
  plugins: [],
}

export default config
