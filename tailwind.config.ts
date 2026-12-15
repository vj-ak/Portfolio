import type { Config } from 'tailwindcss';

// Theme colours are CSS variables (they switch with the theme), so Tailwind can't split them
// into channels. An opacity modifier (`bg-accent/10`) mixes the variable with transparent instead;
// plain utilities stay a bare `var()`.
const themeColor =
  (variable: string) =>
  ({ opacityValue }: { opacityValue?: string }) =>
    opacityValue === undefined || opacityValue.startsWith('var(')
      ? `var(${variable})`
      : `color-mix(in srgb, var(${variable}) calc(${opacityValue} * 100%), transparent)`;

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './content/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: themeColor('--color-bg'),
        surface: themeColor('--color-surface'),
        elevated: themeColor('--color-elevated'),
        border: themeColor('--color-border'),
        ink: {
          DEFAULT: themeColor('--color-text'),
          secondary: themeColor('--color-text-secondary'),
          muted: themeColor('--color-text-muted'),
        },
        accent: {
          DEFAULT: themeColor('--color-accent'),
          hover: themeColor('--color-accent-hover'),
          contrast: themeColor('--color-accent-contrast'),
        },
        foil: {
          DEFAULT: themeColor('--color-foil'),
          contrast: themeColor('--color-night'),
        },
      } as unknown as Record<string, string>,
      fontFamily: {
        display: ['var(--font-fraunces)', 'Georgia', 'serif'],
        'display-italic': ['var(--font-fraunces-italic)', 'Georgia', 'serif'],
        sans: ['var(--font-geist-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        // Fluid editorial scale. Register new keys in lib/utils.ts too, or cn() drops them.
        display: ['clamp(2rem, 1.65rem + 2.4vw, 3.75rem)', { lineHeight: '1.04', letterSpacing: '-0.01em' }],
        h1: ['clamp(2rem, 1.4rem + 2.6vw, 3.25rem)', { lineHeight: '1.08', letterSpacing: '-0.015em' }],
        h2: ['clamp(1.5rem, 1.15rem + 1.75vw, 2.25rem)', { lineHeight: '1.12', letterSpacing: '-0.01em' }],
        title: ['clamp(1.375rem, 1.15rem + 0.9vw, 1.75rem)', { lineHeight: '1.16', letterSpacing: '-0.005em' }],
        h3: ['clamp(1.25rem, 1.1rem + 0.75vw, 1.5rem)', { lineHeight: '1.2' }],
        stat: ['clamp(1.75rem, 1.2rem + 2vw, 2.75rem)', { lineHeight: '1' }],
        lead: ['clamp(1.125rem, 1.05rem + 0.4vw, 1.25rem)', { lineHeight: '1.55' }],
        body: ['1.0625rem', { lineHeight: '1.65' }],
        caption: ['0.8125rem', { lineHeight: '1.5', letterSpacing: '0.02em' }],
        eyebrow: ['0.75rem', { lineHeight: '1.4', letterSpacing: '0.05em' }],
      },
      spacing: {
        '30': '7.5rem',
      },
      maxWidth: {
        // em-based so every text size lands near 70 characters a line (Geist's 1ch is ~0.66em).
        measure: '34em',
        content: '75rem',
        prose: '35rem',
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '8px',
        lg: '12px',
      },
      boxShadow: {
        focus: '0 0 0 2px var(--color-bg), 0 0 0 4px var(--color-focus)',
        subtle: '0 1px 2px rgba(0,0,0,0.04), 0 8px 24px -12px rgba(0,0,0,0.12)',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.22, 1, 0.36, 1)',
        inout: 'cubic-bezier(0.65, 0, 0.35, 1)',
      },
      screens: {
        '3xl': '1920px',
      },
    },
  },
  plugins: [],
};

export default config;
