/**
 * The site's pill buttons (DESIGN.md › Buttons), defined once. Compose with `cn()` for placement or
 * state classes, e.g. `cn(pill.primary, 'mt-10')`.
 */
const base =
  'inline-flex items-center justify-center gap-2 rounded-full border text-center font-mono text-caption uppercase tracking-wider transition-colors duration-200';

/**
 * Button Red with its light label and Proof Red hover: every pressable red control, public pills and
 * CMS buttons alike. The label sits at 3.19:1, so it takes one step more weight; `dark:` keeps that
 * above the night theme's 450 for small mono (globals.css).
 */
export const buttonRed =
  'bg-[var(--color-button-red)] font-medium text-[color:var(--color-button-label)] hover:bg-[var(--color-button-red-hover)] dark:font-medium';

const filled = `border-transparent ${buttonRed}`;

export const pill = {
  /** 44px: page actions. */
  primary: `${base} ${filled} min-h-11 px-6 py-2`,
  /** 36px, level with the top bar's icon buttons; pair it with `tap-target` for a 44px hit area. */
  compact: `${base} ${filled} min-h-9 px-5 py-1.5`,
  /** Hairline outline for alternate actions, including the case-study Source and Live links. */
  ghost: `${base} min-h-11 border-border px-6 py-2 text-ink hover:border-ink-muted`,
} as const;
