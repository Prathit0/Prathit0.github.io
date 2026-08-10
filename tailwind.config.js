/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./pages/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ground: 'var(--ground)',
        paper: 'var(--paper)',
        ink: 'var(--ink)',
        accent: 'var(--accent)',
        'accent-text': 'var(--accent-text)',
        'on-accent': 'var(--on-accent)',
        muted: 'var(--muted)',
        'ground-ink': 'var(--ground-ink)',
        'ground-muted': 'var(--ground-muted)'
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
        hand: ['var(--font-hand)', 'cursive'],
        mono: ['var(--font-mono)', 'monospace']
      },
      fontSize: {
        xs: ['13px', { lineHeight: '1.5' }],
        sm: ['15px', { lineHeight: '1.6' }],
        base: ['17px', { lineHeight: '1.55' }],
        lg: ['21px', { lineHeight: '1.38' }],
        xl: ['28px', { lineHeight: '1.15' }],
        '2xl': ['38px', { lineHeight: '1.1' }],
        '3xl': ['52px', { lineHeight: '1.05' }]
      },
      letterSpacing: {
        display: '-0.02em',
        label: '0.14em'
      },
      boxShadow: {
        object: '0 24px 44px -18px var(--shadow), 0 3px 9px -5px var(--shadow)',
        envelope: '0 16px 30px -14px var(--shadow)'
      }
    }
  },
  plugins: []
};
