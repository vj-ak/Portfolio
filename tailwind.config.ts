import type { Config } from 'tailwindcss';
import plugin from 'tailwindcss/plugin';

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
        // Fraunces speaks, Geist explains, Geist Mono labels.
        display: ['var(--font-fraunces)', 'Georgia', 'serif'],
        'display-italic': ['var(--font-fraunces-italic)', 'Georgia', 'serif'],
        sans: ['var(--font-geist-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        // The site's five sizes, stored as CSS variables in globals.css. The first screen uses three:
        // headline, body and label. Register new keys in lib/utils.ts too, or cn() drops them.
        headline: ['var(--text-headline)', { lineHeight: '1.04', letterSpacing: '-0.015em' }],
        heading: ['var(--text-heading)', { lineHeight: '1.1', letterSpacing: '-0.01em' }],
        subheading: ['var(--text-subheading)', { lineHeight: '1.2', letterSpacing: '-0.005em' }],
        body: ['var(--text-body)', { lineHeight: '1.5' }],
        label: ['var(--text-label)', { lineHeight: '1.5' }],
        // Studio only.
        h3: ['clamp(1.25rem, 1.1rem + 0.75vw, 1.5rem)', { lineHeight: '1.2' }],
        caption: ['0.8125rem', { lineHeight: '1.5', letterSpacing: '0.02em' }],
        eyebrow: ['0.75rem', { lineHeight: '1.4', letterSpacing: '0.05em' }],
      },
      maxWidth: {
        // em-based so every text size stays under 65 characters a line; `prose` is the same at 18px.
        measure: '27.5em',
        prose: '30.9375rem',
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
      // Every state change shares one time and one curve, unless a class says otherwise.
      transitionDuration: { DEFAULT: 'var(--interact-time)' },
      transitionTimingFunction: {
        DEFAULT: 'var(--interact-ease)',
        out: 'cubic-bezier(0.22, 1, 0.36, 1)',
        inout: 'cubic-bezier(0.65, 0, 0.35, 1)',
      },
      screens: {
        '3xl': '1920px',
      },
    },
  },
  plugins: [
    // Hover on the public site: only for a pointer that can hover, so a tap never leaves it stuck on.
    plugin(({ addVariant }) => {
      addVariant('pointer', '@media (hover: hover) { &:hover }');
      addVariant('group-pointer', '@media (hover: hover) { :merge(.group):hover & }');
    }),
  ],
};

export default config;
