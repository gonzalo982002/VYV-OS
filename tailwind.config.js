/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    // Escala de espaciado reemplazada por completo: solo los valores de la
    // sección 2.3 del documento de arranque. Nada fuera de esta lista.
    spacing: {
      0: '0px',
      1: '4px',
      2: '8px',
      3: '12px',
      4: '16px',
      5: '20px',
      6: '24px',
      7: '32px',
      8: '40px',
      9: '56px',
      10: '72px',
    },
    fontFamily: {
      sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
    },
    fontSize: {
      'display-xl': ['56px', { lineHeight: '1', fontWeight: '300' }],
      'display-l': ['40px', { lineHeight: '1.05', fontWeight: '300' }],
      'display-m': ['28px', { lineHeight: '1.1', fontWeight: '400' }],
      title: ['15px', { lineHeight: '1.3', fontWeight: '500' }],
      body: ['14px', { lineHeight: '1.45', fontWeight: '400' }],
      label: ['13px', { lineHeight: '1.4', fontWeight: '400' }],
      caption: ['12px', { lineHeight: '1.4', fontWeight: '400' }],
      micro: [
        '11px',
        { lineHeight: '1.2', fontWeight: '500', letterSpacing: '0.08em' },
      ],
    },
    borderRadius: {
      none: '0px',
      panel: 'var(--radius-panel)',
      card: 'var(--radius-card)',
      tile: 'var(--radius-tile)',
      ctrl: 'var(--radius-ctrl)',
      pill: 'var(--radius-pill)',
      full: '9999px',
    },
    extend: {
      colors: {
        void: 'var(--bg-void)',
        surface: 'var(--bg-surface)',
        elevated: 'var(--bg-elevated)',
        inset: 'var(--bg-inset)',
        rail: 'var(--bg-rail)',

        hairline: 'var(--border-hairline)',
        'border-strong': 'var(--border-strong)',
        focus: 'var(--border-focus)',

        primary: 'var(--text-primary)',
        secondary: 'var(--text-secondary)',
        tertiary: 'var(--text-tertiary)',
        disabled: 'var(--text-disabled)',

        lime: 'var(--accent-lime)',
        'lime-dim': 'var(--accent-lime-dim)',

        mint: 'var(--accent-mint)',

        yellow: 'var(--signal-yellow)',
        danger: 'var(--signal-danger)',
        warn: 'var(--signal-warn)',
        info: 'var(--signal-info)',
        violet: 'var(--signal-violet)',
        magenta: 'var(--signal-magenta)',
      },
      backgroundImage: {
        'grad-detail': 'var(--grad-detail)',
        'grad-score': 'var(--grad-score)',
        'grad-amount': 'var(--grad-amount)',
        'grad-chart-fill': 'var(--grad-chart-fill)',
      },
      boxShadow: {
        'lime-glow': '0 0 20px var(--accent-lime-glow)',
      },
    },
  },
  plugins: [],
};
