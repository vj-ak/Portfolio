# Design System Export: "The Engineer's Monograph"

A portable, framework-agnostic export of the visual system behind vijayakash.com, written so it can be lifted into a different product (a dashboard, docs site, marketing page, internal tool, or mobile web app) without reading this codebase.

- **Source of truth for this repo:** [`DESIGN.md`](../DESIGN.md) (project-specific, normative) and `.impeccable/design.json` (machine sidecar).
- **This file:** the reusable core, minus portfolio-only content (hero splash, index rail, résumé links, CMS workflow copy).
- **Snapshot date:** 2026-12-14. If tokens change in `app/globals.css` or `tailwind.config.ts`, update this export too.

---

## 1. Identity in one paragraph

Warm paper, press-black ink, crimson as a proof mark and gold foil for distinction, set like a privately printed monograph. Structure comes from type, 1px hairlines and generous vertical rhythm, not cards or shadows. A serif at regular weight speaks, a neutral sans explains, a mono labels. Both light and dark themes are first-class. Motion is restrained and editorial: one easing curve, short durations, everything skippable under reduced motion.

**Key characteristics**
- Warm paper by day, pitch black at night; crimson for action/focus/position, gold for distinction only.
- Fraunces 400 speaks, Geist explains, Geist Mono labels.
- Hairline-ruled ledgers instead of card grids; tonal steps instead of shadows.
- Pills for public actions, 12px corners for visual content, 6px for dense app controls, 4px for labels.
- 1200px container, 12-column grid, one 32px gutter, two-step vertical rhythm.

**Visual anti-references (do not drift toward):** glassmorphism, gradient hero blobs, card-grid SaaS templates, drop-shadowed tiles, bold-weight serif headlines, neon multi-hue palettes.

---

## 2. Color tokens

### 2.1 Semantic tokens (use these in components)

| Token | Light | Dark | Role |
|---|---|---|---|
| `--color-bg` | `#f6f5f1` Warm Paper | `#0a0a0a` Night Paper | Page background, browser `theme-color` |
| `--color-surface` | `#fbfaf7` Paper Surface | `#121212` Night Surface | Image wells, figure frames, code blocks, raised bands |
| `--color-elevated` | `#ffffff` Bright Sheet | `#181818` Night Sheet | Top layer: form fields, popovers |
| `--color-border` | `#e4e1d9` Hairline Rule | `rgba(237,235,230,0.12)` Night Rule | Every border and rule (decorative, 1.2:1) |
| `--color-text` | `#1a1815` Press Ink | `#eceae3` Lamplit Ink | Headings, primary text (16.2:1 / 16.45:1) |
| `--color-text-secondary` | `#575249` Faded Ink | `#b4afa4` Faded Lamplit Ink | Body copy, leads, secondary controls (7.1:1 / 9.06:1) |
| `--color-text-muted` | `#6f6a5e` Pencil Grey | `#8d887c` Night Pencil | Metadata, labels — **the lightest allowed text** (4.9:1 / 5.61:1) |
| `--color-accent` | `#dc143c` Proof Red | `#ff1e27` Night Red | Links, active hairline, progress line, focus, selection |
| `--color-accent-hover` | `#b20d2e` Deep Proof | `#ff5d64` Bright Red | Theme-mapped red hover |
| `--color-accent-contrast` | `#ffffff` | `#eceae3` | Text on red surfaces (never black) |
| `--color-focus` | = accent | = accent | Focus ring |

### 2.2 Fixed tokens (do not change with theme)

| Token | Value | Role |
|---|---|---|
| `--color-night` | `#0a0a0a` | Pitch Black; dark islands (app rail, splash), text on gold |
| `--color-night-ink` | `#eceae3` | Light ink on black |
| `--color-button-red` | `#ff1e27` | Fill of every pressable red control in both themes |
| `--color-button-red-hover` | `#dc143c` | Hover fill |
| `--color-button-label` | `#eceae3` | Label on Button Red (3.19:1 → set at weight 500; owner-accepted trade-off) |
| `--color-foil` | `#ffd700` | Gold Foil: small marks only; always paired with `--color-night` (14.12:1) |

> **Porting note on button contrast:** the `#ff1e27` / `#eceae3` pair is a deliberate brand choice that measures 3.19:1. For a new product with stricter accessibility requirements, use `--color-accent` (`#dc143c`) as the fill with `#ffffff` labels (4.99:1) instead.

### 2.3 Color rules
- **Ink and Foil Rule.** Red marks actions, current location, focus and small proof marks. Gold distinguishes (featured, pending, advisory) and never acts as a button, link or nav color.
- **Pencil Floor Rule.** Nothing lighter than `--color-text-muted` is text. Lighter = a rule.
- Never put bare gold text or gold lines on paper (1.29:1); gold always sits as a fill with a black edge or black lettering.
- Tints come from mixing a token with transparent (`color-mix(in srgb, var(--color-accent) 10%, transparent)`), so they follow the theme.
- No gradients, no extra brand hues. Status colors beyond red/gold (info/success/warning) are off-system; if a new product needs them, add them as muted, paper-compatible tokens and document them.

---

## 3. Typography

### 3.1 Families

| Voice | Family | Fallbacks | Weights shipped | Use |
|---|---|---|---|---|
| Speaks | **Fraunces** (opsz axis kept) | Georgia, serif | 400 roman, 400 italic (lazy) | Headlines, titles, stats, pull quotes |
| Explains | **Geist** | system-ui, sans-serif | 400–600 | Body, leads, captions, app controls |
| Labels | **Geist Mono** | ui-monospace, monospace | 400–600 | Buttons, nav, dates, tags, counts, code |

All three are OFL-licensed; self-host trimmed latin subsets (~126 KB total). Load with `font-display: swap`; preload roman serif + sans only.

### 3.2 Type scale (fluid)

| Role | Family | Size | Line-height | Tracking | Use |
|---|---|---|---|---|---|
| `display` | Fraunces 400 | `clamp(2rem, 1.65rem + 2.4vw, 3.75rem)` | 1.04 | -0.01em | One hero headline per product |
| `h1` | Fraunces 400 | `clamp(2rem, 1.4rem + 2.6vw, 3.25rem)` | 1.08 | -0.015em | Page titles |
| `h2` | Fraunces 400 | `clamp(1.5rem, 1.15rem + 1.75vw, 2.25rem)` | 1.12 | -0.01em | Section titles (max 20ch) |
| `title` | Fraunces 400 | `clamp(1.375rem, 1.15rem + 0.9vw, 1.75rem)` | 1.16 | -0.005em | Featured item titles |
| `h3` | Fraunces 400 | `clamp(1.25rem, 1.1rem + 0.75vw, 1.5rem)` | 1.2 | 0 | Ledger rows, groups, dialog titles |
| `stat` | Fraunces 400 | `clamp(1.75rem, 1.2rem + 2vw, 2.75rem)` | 1 | 0 | Numeric figures (tabular-nums) |
| `lead` | Geist 400 | `clamp(1.125rem, 1.05rem + 0.4vw, 1.25rem)` | 1.55 | 0 | One intro paragraph per section |
| `body` | Geist 400 | `1.0625rem` (17px) | 1.65 | 0 | Default text |
| `prose` | Geist 400 | `1.0625rem` | 1.7 (1.75 dark) | 0 | Long-form articles |
| `caption` | Geist 400 | `0.8125rem` (13px) | 1.5 | 0.02em | Figure captions, footer links |
| `label` | Geist Mono 400, UPPERCASE | `0.8125rem` | 1.5 | 0.05em | Buttons, nav, text actions |
| `eyebrow` | Geist Mono 400, UPPERCASE | `0.75rem` (12px) | 1.4 | 0.05em | Metadata, tags, field labels |
| `control` | Geist 400 | `0.875rem` (14px) | 1.25rem | 0 | Dense app UI: nav, fields, tables |
| `app-title` | Fraunces 400 | `1.75rem` fixed | 1.25 | 0 | App page titles (fixed, not fluid) |

### 3.3 Type rules
- **Regular Weight Rule.** Fraunces is always 400. Hierarchy comes from size and space, never bold. Allowed heavier weights: Geist 500/600 for emphasis (`strong`, `h4`, dense-app section headings), Geist Mono 500 on red buttons.
- **Three Voices Rule.** Mono only for things scanned or measured (controls, dates, counts, tags, code, tech names). Names, emails, places are sans.
- **Title-First Rule.** A heading is the first thing in its block. No kicker/eyebrow/number above a heading; metadata follows in a meta row.
- **Measure in em, not ch.** Geist's `1ch ≈ 0.66em`. Body: `max-width: 34em` (~70 chars). Articles: `35rem`. Article column: `44rem`.
- Headings `text-wrap: balance`; paragraphs/list items/captions `text-wrap: pretty`; headings `overflow-wrap: anywhere`.
- Dark theme halation fix: body `letter-spacing: 0.005em`, mono weight 450, prose line-height 1.75.

---

## 4. Layout and spacing

| Token | Value |
|---|---|
| Container max-width | `75rem` (1200px), centred |
| Side padding | 24px → 32px from 640px → 48px from 1024px |
| Grid | 12 columns from 1024px, single 32px gutter; below that 1–2 tracks |
| Breakpoints | sm 640, md 768, lg 1024, (wide margin 1360), 3xl 1920 |
| Header height | 72px public (`--header-height: 4.5rem`), 56px dense app |
| Optional banner | 40px (`--banner-height`, 0 when hidden) |
| App rail | 240px fixed from 1024px; 288px drawer (max 85vw) below |
| App content column | `72rem` (1152px) |
| Side panel (inspector/margin) | `24rem` from 1280px; sheet below |

**Spacing steps in use:** 4, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 120, 128 px (Tailwind default 4px scale plus `30` = 7.5rem).

**Vertical rhythm (two steps only):**
- `chapter` — opens a new part of the page: 96px top (128px from lg).
- `continue` — follows a related section: 64px top (80px from lg).
- Sections carry **top space only**; never add bottom padding (gaps would double).
- Section heading → content: 64px. Title → intro: 16px. Footer starts 120px below last section.

**Two Lines Rule.** On the 12-col grid, ledger content starts at **column 4** (meta/labels in 1–3); second columns start at **column 8**. Standard splits: 7/5, 3/9, 4/8, 6+5-from-8.

**Hairline Ledger Rule.** Collections are full-width rows separated by 1px `--color-border`, closed with a final rule. Row padding 16 / 20 / 24px by density. Never card grids.

**Touch targets:** ≥ 44×44px below 1024px. Small visual marks get an invisible expanded hit area (`::after` sized `max(100%, 2.75rem)`).

---

## 5. Shape, elevation, borders

| Radius | Value | Use |
|---|---|---|
| `full` | 9999px | Public buttons (pills), icon buttons, badges, proof marks |
| `lg` | 12px | Figures, images, diagrams, dialogs |
| `DEFAULT` | 8px | Code blocks, floating previews |
| `md` | 6px | Dense-app controls (inputs, buttons, menus), diagram nodes |
| `sm` | 4px | Tags, chips, inline code |

- **Borders:** always 1px `--color-border`. Only heavier lines: 2px red (pull-quote rule, progress line, active tab underline, selection edge).
- **Flat Paper Rule.** No shadows on cards, buttons or frames. Depth = tonal step (bg → surface → elevated) + hairline.
- **Only shadow:** `--shadow-subtle: 0 1px 2px rgba(0,0,0,.04), 0 8px 24px -12px rgba(0,0,0,.12)` for things that genuinely float over content (hover previews, sign-in card, popovers).
- **Scrolled header:** after 24px scroll, add a bottom hairline, a 94% bg veil (`color-mix(in srgb, var(--color-bg) 94%, transparent)`) and `backdrop-filter: blur(12px)`.
- Images: clip to frame radius, `object-fit: cover`; never circles/organic masks. Dark theme: illustrations at `filter: brightness(.9)`.

---

## 6. Motion

| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | **Every** transition (the house ease) |
| `--ease-inout` | `cubic-bezier(0.65, 0, 0.35, 1)` | Symmetric moves only |
| `--dur-fast` | 150ms | Hover/color |
| `--dur-base` | 250ms | Theme swap, small state |
| State changes | 150–350ms | Underline grow (300ms), accordion (350ms) |
| Entrances | 600–800ms | `rise-in` 16px fade-up; headline mask rise 800ms max |

**Patterns worth reusing**
- **Rise-in:** `opacity 0 → 1`, `translateY(16px) → 0` on the house ease. Only hide content once a `.js` class is on `<html>`; remove `.js` after 3s if the app never hydrates so content is never stuck invisible.
- **Never put first-screen content behind a scroll observer** (short laptops never trigger it).
- **Progress line:** a 2px accent line at the foot of the header: starts at 100ms, exponential approach to 94%, completes and lifts on arrival, gives up after 15s.
- **Skeletons "in blind":** the real layout with text replaced by bars (`height: .62em`, 8% ink; wells 4% ink) that breathe over 1.8s (opacity → .45). No shimmer sweep. Show after 300ms; dissolve on arrival.
- **Highlight-on-jump:** 28% gold tint, hold 900ms, settle over 1.2s. One highlight, never a repeating flash.
- **Marquee:** must be pausable (hover, focus-within, explicit toggle); static wrapped list under reduced motion.

**Reduced-motion contract (copy verbatim):**
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
    scroll-behavior: auto !important;
  }
}
```

---

## 7. Components (portable recipes)

All recipes assume the tokens in §9. Class names are illustrative; rename to your convention.

### 7.1 Buttons

| Variant | Shape | Size | Fill / text | Hover |
|---|---|---|---|---|
| Primary (public) | pill | min-h 44px, px 24px | Button Red / button label, Label type @500 | fill → `--color-button-red-hover` |
| Compact (public) | pill | min-h 36px, px 20px (+44px hit area) | same | same |
| Ghost (public) | pill, 1px hairline | min-h 44px, px 24px | transparent / text | border → muted |
| Icon | 36px circle, 1px hairline | 16–20px icon in text-secondary | — | icon → text, border → muted |
| Text action | none | Label type + 16px arrow | text-secondary | text → text or accent; arrow moves 4px |
| App primary | 6px | h 36px (32 sm), px 14px (10 sm) | Button Red | → red hover |
| App secondary | 6px, hairline | same | text | border → muted, bg → surface |
| App quiet | 6px, none | same | text-secondary | bg → surface, text → text |
| App danger | 6px, 50% red edge | same | accent | edge stronger + 10% red tint |

**Busy state (important):** never `disabled` while a button's own action runs (focus would drop). Use `aria-disabled="true"` + an in-flight lock, keep full contrast, swap label to a progress verb ("Saving…"), `cursor: progress`. Real `disabled` (50% opacity, `not-allowed`) only when there is nothing to do.

**One Red Rule (app screens).** At most one Button Red per screen. A modal is its own screen.

```css
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: .5rem;
  font: 400 .8125rem/1.5 var(--font-mono); letter-spacing: .05em; text-transform: uppercase;
  border: 1px solid transparent; border-radius: 9999px;
  min-height: 2.75rem; padding: .5rem 1.5rem;
  transition: background-color 200ms var(--ease-out), border-color 200ms var(--ease-out), color 200ms var(--ease-out);
}
.btn--primary { background: var(--color-button-red); color: var(--color-button-label); font-weight: 500; }
.btn--primary:hover { background: var(--color-button-red-hover); }
.btn--ghost { border-color: var(--color-border); color: var(--color-text); }
.btn--ghost:hover { border-color: var(--color-text-muted); }
.btn[aria-disabled="true"] { cursor: progress; }
@media (forced-colors: active) { .btn { border-color: ButtonText; } }
```

### 7.2 Inputs

- **Underline field (public/marketing forms):** transparent, only a 1px muted bottom rule (≥3:1), 12px vertical padding, Body type; Eyebrow label above. Focus: rule → accent + 1px inset to make 2px without layout shift; caret accent. Invalid: red rule + `aria-invalid` + specific caption message; focus first invalid on submit.
- **Boxed field (dense apps):** `--color-elevated` fill, 1px hairline, 6px radius, 8×12px padding, Control type; selects 36px tall. Hover edge → 70% muted. Focus edge → accent + 1px accent ring. Label in Eyebrow above; hint/error 12px below; optional mono counter right (red when out of range).

```css
.field { display:block; width:100%; background:var(--color-elevated); color:var(--color-text);
  border:1px solid var(--color-border); border-radius:6px; padding:.5rem .75rem;
  font:400 .875rem/1.25rem var(--font-sans); transition:border-color 150ms var(--ease-out); }
.field::placeholder { color:var(--color-text-muted); }
.field:hover { border-color:color-mix(in srgb, var(--color-text-muted) 70%, transparent); }
.field:focus { outline:none; border-color:var(--color-accent); box-shadow:0 0 0 1px var(--color-accent); }
.field[aria-invalid="true"] { border-color:var(--color-accent); }
.field-label { font:400 .75rem/1.4 var(--font-mono); letter-spacing:.05em; text-transform:uppercase; color:var(--color-text-muted); }
```

### 7.3 Tags, chips, status

- **Tag:** Eyebrow type, text-secondary, 1px hairline, 4px radius, 4×10px padding. No fill, no hover.
- **Badge:** red Eyebrow text, unfilled pill, 40% red border, 2×10px.
- **Status chip (apps):** 4px radius, 1px edge, 2×6px, Eyebrow + 12px icon. Draft = hairline/text-secondary; In review = 60% muted edge; Needs changes = 60% red edge + red text; Ready = 50% ink edge; Archived = hairline/muted. **Filled only:** Scheduled/pending = gold + black text; Published/live = ink fill + paper text.
- **Proof marks (signature validation pattern):** blocking = 20px red ring (2px edge, empty centre, red count); advisory = gold coin with 1px black edge + black count; counts in 12px mono @600; always also stated in text ("2 blocking, 1 suggestion"). Show only the graver mark in compact counters.

### 7.4 Navigation

- **Top bar:** fixed, 72px, container-width. Wordmark in 18px Fraunces + 6px red dot. Nav links in Label type, text-secondary; current → text with a 1px red underline that grows over 300ms. Collapse links into a menu via a **container query in rem** (follows user text size), not a viewport breakpoint.
- **Mobile sheet:** full-screen bg sheet, header aligned exactly over the top bar, H3 Fraunces rows with hairlines, staggered 40ms. Focus → Close; Tab trapped; Esc returns focus to trigger. `scrollbar-gutter: stable` on root. Menu trigger is a real link to a footer index (works without JS).
- **App rail:** 240px pitch-black `.dark` island in both themes; links in Control type with 16px icons; groups under Eyebrow headings; current = Night Sheet bg + light ink + red icon. Drawer + 60% black scrim below 1024px.
- **Tabs:** Control type; current = 2px accent underline.
- **Wayfinding Rule (apps).** Navigation is words (sans + icon); actions are labels (mono, button-shaped).
- **Skip link:** first tab stop, compact red pill top-left on focus.

### 7.5 Ledger rows (signature)

Full-width rows between hairlines; title (H3 Fraunces) first in reading order; meta column 1–3 beside it from sm/md/lg; content from column 4. Hover: title → accent, trailing arrow shifts 2px. Expandable rows use native `<details>` (animate to auto height where supported). Tables: head = Eyebrow muted over a hairline, 8px vertical; cells 12px vertical over a hairline; row hover = surface.

### 7.6 Figure frame

12px radius, 1px hairline, surface well, `object-fit: cover`. Caption below in Caption type, muted; optional red mono "Fig. NN" only when numbered references are meaningful. Decorative images get `alt=""`. First-screen images load eagerly with high fetch priority; others fade in over 500ms from a breathing well.

### 7.7 Stat block

Fraunces `stat` figure (tabular numerals) above a Caption label ≤22ch in text-secondary. Word values drop to H3 so they never overflow.

### 7.8 Meta row

Eyebrow items in muted, separated by a centred "·" (or a 24px hairline). Separators live in each item's leading gutter inside a clipped row so wraps never start/end on one. Only a category may take accent.

### 7.9 Pull quote and prose

- Pull quote: italic Fraunces at H3 size, text color, 2px accent left rule, 24px indent.
- Prose: text-secondary, 1.4em between blocks; h2 1.5rem / h3 1.25rem Fraunces in text color with 2.2em above; `strong` and `h4` Geist 600 in text color; links accent with 1px underline at 3px offset; `ul` markers = 6px × 1px red dashes; code blocks on surface, hairline, 8px radius, 14px mono, 1.55 leading, focusable `role="region"` with a label so overflow scrolls by keyboard.

### 7.10 Feedback surfaces

- **Notice:** 6px hairline box on surface + icon; error = 50% red edge + red icon, `role="alert"`.
- **Empty state:** centred 20px Fraunces title, one Faded Ink sentence, one action.
- **Dialog:** 28rem surface panel, 12px radius, over 50% black scrim; Fraunces H3 title; Cancel + one red confirm; destructive adds a red warning icon. Typed confirmation for irreversible deletes of live content.
- **Error page:** H1 naming the failure, Lead saying it wasn't the user's fault, "Try again" + "Back home", mono reference ID for logs.

### 7.11 Icons

Feather (`react-icons/fi` or `feather-icons`) at 16–20px in `currentColor`, 2px stroke on a 24px grid. Lucide is the only permitted fallback, and only for glyphs Feather lacks (editor toolbars).

---

## 8. Accessibility and resilience contract

These are part of the design, not extras:

1. Focus ring on everything: `outline: 2px solid var(--color-focus); outline-offset: 3px;`. Only replace it with an equally visible in-place edge (as fields do).
2. Text contrast floor = muted token (≥4.5:1 on both backgrounds). Borders are decorative and never the only edge of an input.
3. 44×44px hit areas at touch widths.
4. 200% text from 320px wide without horizontal scroll; collapse nav via rem container queries.
5. Works without JS: content visible, native `<details>`, forms degrade (e.g. `mailto:`), theme follows `prefers-color-scheme`, JS-only controls hidden until hydrated (`[data-requires-js]`).
6. Forced colors: filled pills gain a real `ButtonText` border; current-location cue becomes an underline; skeleton bars use `GrayText`.
7. Print: all revealed content at full opacity; progress/skeleton overlays hidden.
8. Status updates via `aria-live="polite"`; errors name cause + next step and preserve user input.
9. No route-level loading shells that mask real HTTP status (e.g. Next.js `loading.tsx` above pages that can 404/redirect); use client skeletons.
10. Every optional/CMS field is guarded: empty → fallback or hidden, never an empty `href` or broken image.

---

## 9. Drop-in token files

### 9.1 CSS custom properties

```css
:root {
  /* fixed */
  --color-night: #0a0a0a;
  --color-night-ink: #eceae3;
  --color-crimson: #dc143c;
  --color-crimson-deep: #b20d2e;
  --color-on-crimson: #ffffff;
  --color-spark: #ff1e27;
  --color-button-red: #ff1e27;
  --color-button-red-hover: var(--color-crimson);
  --color-button-label: #eceae3;
  --color-foil: #ffd700;

  /* semantic – light */
  --color-bg: #f6f5f1;
  --color-surface: #fbfaf7;
  --color-elevated: #ffffff;
  --color-border: #e4e1d9;
  --color-text: #1a1815;
  --color-text-secondary: #575249;
  --color-text-muted: #6f6a5e;
  --color-accent: var(--color-crimson);
  --color-accent-hover: var(--color-crimson-deep);
  --color-accent-contrast: var(--color-on-crimson);
  --color-focus: var(--color-accent);

  /* type */
  --font-display: 'Fraunces', Georgia, serif;
  --font-sans: 'Geist', system-ui, sans-serif;
  --font-mono: 'Geist Mono', ui-monospace, SFMono-Regular, monospace;

  /* motion */
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-inout: cubic-bezier(0.65, 0, 0.35, 1);
  --dur-fast: 150ms;
  --dur-base: 250ms;

  /* shape & depth */
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius: 8px;
  --radius-lg: 12px;
  --radius-full: 9999px;
  --shadow-subtle: 0 1px 2px rgba(0,0,0,0.04), 0 8px 24px -12px rgba(0,0,0,0.12);

  /* layout */
  --container: 75rem;
  --measure: 34em;
  --prose: 35rem;
  --header-height: 4.5rem;
  --banner-height: 0rem;

  color-scheme: light;
}

.dark {
  --color-bg: var(--color-night);
  --color-surface: #121212;
  --color-elevated: #181818;
  --color-border: rgba(237, 235, 230, 0.12);
  --color-text: var(--color-night-ink);
  --color-text-secondary: #b4afa4;
  --color-text-muted: #8d887c;
  --color-accent: var(--color-spark);
  --color-accent-hover: #ff5d64;
  --color-accent-contrast: var(--color-night-ink);
  color-scheme: dark;
}

/* No-JS fallback: follow the OS when no theme class is set */
@media (prefers-color-scheme: dark) {
  html:not(.light):not(.dark) {
    --color-bg: var(--color-night);
    --color-surface: #121212;
    --color-elevated: #181818;
    --color-border: rgba(237, 235, 230, 0.12);
    --color-text: var(--color-night-ink);
    --color-text-secondary: #b4afa4;
    --color-text-muted: #8d887c;
    --color-accent: var(--color-spark);
    --color-accent-hover: #ff5d64;
    --color-accent-contrast: var(--color-night-ink);
    color-scheme: dark;
  }
}

body {
  background: var(--color-bg);
  color: var(--color-text);
  font-family: var(--font-sans);
  font-feature-settings: 'kern', 'liga', 'calt';
  -webkit-font-smoothing: antialiased;
  transition: background-color var(--dur-base) var(--ease-out), color var(--dur-base) var(--ease-out);
}
.dark body { letter-spacing: 0.005em; }
::selection { background: var(--color-accent); color: var(--color-accent-contrast); }
:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 3px; border-radius: 2px; }
h1, h2, h3, h4 { text-wrap: balance; overflow-wrap: anywhere; }
p, li, blockquote, figcaption { text-wrap: pretty; }
```

### 9.2 Tailwind preset (v3)

```ts
// design-preset.ts — use as `presets: [designPreset]` in tailwind.config.ts
import type { Config } from 'tailwindcss';

const themeColor = (v: string) => ({ opacityValue }: { opacityValue?: string }) =>
  opacityValue === undefined || opacityValue.startsWith('var(')
    ? `var(${v})`
    : `color-mix(in srgb, var(${v}) calc(${opacityValue} * 100%), transparent)`;

export default {
  darkMode: 'class',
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
        foil: { DEFAULT: themeColor('--color-foil'), contrast: themeColor('--color-night') },
      } as unknown as Record<string, string>,
      fontFamily: {
        display: ['var(--font-fraunces)', 'Georgia', 'serif'],
        'display-italic': ['var(--font-fraunces-italic)', 'Georgia', 'serif'],
        sans: ['var(--font-geist-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'ui-monospace', 'monospace'],
      },
      fontSize: {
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
      spacing: { '30': '7.5rem' },
      maxWidth: { measure: '34em', content: '75rem', prose: '35rem' },
      borderRadius: { sm: '4px', DEFAULT: '8px', lg: '12px' }, // md (6px) and full are Tailwind defaults
      boxShadow: {
        focus: '0 0 0 2px var(--color-bg), 0 0 0 4px var(--color-focus)',
        subtle: '0 1px 2px rgba(0,0,0,0.04), 0 8px 24px -12px rgba(0,0,0,0.12)',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.22, 1, 0.36, 1)',
        inout: 'cubic-bezier(0.65, 0, 0.35, 1)',
      },
      screens: { '3xl': '1920px' },
    },
  },
} satisfies Partial<Config>;
```

> **tailwind-merge gotcha:** custom `fontSize` keys (`text-h2`, `text-eyebrow`, …) must be registered via `extendTailwindMerge({ extend: { classGroups: { 'font-size': [...] } } })`, or `cn()` treats them as colors and drops them when combined with a text-color class.

### 9.3 W3C design-tokens JSON (for Figma / Style Dictionary)

```json
{
  "color": {
    "light": {
      "bg":              { "$type": "color", "$value": "#f6f5f1" },
      "surface":         { "$type": "color", "$value": "#fbfaf7" },
      "elevated":        { "$type": "color", "$value": "#ffffff" },
      "border":          { "$type": "color", "$value": "#e4e1d9" },
      "text":            { "$type": "color", "$value": "#1a1815" },
      "text-secondary":  { "$type": "color", "$value": "#575249" },
      "text-muted":      { "$type": "color", "$value": "#6f6a5e" },
      "accent":          { "$type": "color", "$value": "#dc143c" },
      "accent-hover":    { "$type": "color", "$value": "#b20d2e" },
      "accent-contrast": { "$type": "color", "$value": "#ffffff" }
    },
    "dark": {
      "bg":              { "$type": "color", "$value": "#0a0a0a" },
      "surface":         { "$type": "color", "$value": "#121212" },
      "elevated":        { "$type": "color", "$value": "#181818" },
      "border":          { "$type": "color", "$value": "rgba(237,235,230,0.12)" },
      "text":            { "$type": "color", "$value": "#eceae3" },
      "text-secondary":  { "$type": "color", "$value": "#b4afa4" },
      "text-muted":      { "$type": "color", "$value": "#8d887c" },
      "accent":          { "$type": "color", "$value": "#ff1e27" },
      "accent-hover":    { "$type": "color", "$value": "#ff5d64" },
      "accent-contrast": { "$type": "color", "$value": "#eceae3" }
    },
    "fixed": {
      "night":            { "$type": "color", "$value": "#0a0a0a" },
      "night-ink":        { "$type": "color", "$value": "#eceae3" },
      "button-red":       { "$type": "color", "$value": "#ff1e27" },
      "button-red-hover": { "$type": "color", "$value": "#dc143c" },
      "button-label":     { "$type": "color", "$value": "#eceae3" },
      "foil":             { "$type": "color", "$value": "#ffd700" }
    }
  },
  "font": {
    "display": { "$type": "fontFamily", "$value": ["Fraunces", "Georgia", "serif"] },
    "sans":    { "$type": "fontFamily", "$value": ["Geist", "system-ui", "sans-serif"] },
    "mono":    { "$type": "fontFamily", "$value": ["Geist Mono", "ui-monospace", "monospace"] }
  },
  "radius": {
    "sm":      { "$type": "dimension", "$value": "4px" },
    "md":      { "$type": "dimension", "$value": "6px" },
    "default": { "$type": "dimension", "$value": "8px" },
    "lg":      { "$type": "dimension", "$value": "12px" },
    "full":    { "$type": "dimension", "$value": "9999px" }
  },
  "shadow": {
    "subtle": { "$type": "string", "$value": "0 1px 2px rgba(0,0,0,0.04), 0 8px 24px -12px rgba(0,0,0,0.12)" }
  },
  "motion": {
    "ease-out":   { "$type": "cubicBezier", "$value": [0.22, 1, 0.36, 1] },
    "ease-inout": { "$type": "cubicBezier", "$value": [0.65, 0, 0.35, 1] },
    "dur-fast":   { "$type": "duration", "$value": "150ms" },
    "dur-base":   { "$type": "duration", "$value": "250ms" }
  },
  "layout": {
    "container": { "$type": "dimension", "$value": "75rem" },
    "measure":   { "$type": "dimension", "$value": "34em" },
    "prose":     { "$type": "dimension", "$value": "35rem" },
    "gutter":    { "$type": "dimension", "$value": "32px" },
    "header":    { "$type": "dimension", "$value": "72px" }
  }
}
```

---

## 10. Adapting to a different use case

Keep the **invariants**; tune the **dials**.

**Invariants (never change without a deliberate redesign)**
- Paper/black + red + gold palette and its roles; no new brand hues, no gradients.
- Fraunces 400 / Geist / Geist Mono and the Three Voices Rule.
- Hairlines and tonal steps instead of shadows; single subtle shadow for floating layers.
- House ease; reduced-motion contract; focus ring; 44px targets; muted-text floor.
- Title-first headings; em-based measures.

**Dials by surface type**

| Use case | Mode | Density | Type emphasis | Corners | Red usage | Notes |
|---|---|---|---|---|---|---|
| Marketing / landing | Persuade | Comfortable (chapter 96–128px) | `display` hero + `h2` sections | Pills for CTAs | One primary CTA per viewport | Allow one signature motion moment; real imagery in figure frames |
| Docs / blog / knowledge base | Read | Comfortable | `h1` + `prose`, 35rem column | 8px code, 4px inline code | Links + progress line only | Ledger index pages; numbered figures; focusable code regions |
| Dashboard / admin / internal tool | Operate | Dense (`control` 14px, 36px controls) | `app-title` fixed 28px, Geist 600 section heads | 6px everywhere | One Red Rule per screen | Black rail island, ledger tables, status chips, proof marks for validation |
| Gallery / portfolio / showcase | Experience | Comfortable | `title`/`h3` captions, art leads | 12px frames | Minimal | Chrome recedes; let figures dominate |
| Mobile web app | Operate | Medium | Same scale (fluid clamps already shrink) | 6px controls, pills for primary | One Red Rule | Bottom-sheet = margin-sheet pattern; 44px targets everywhere |
| Email / PDF / print | Read | Comfortable | Serif heads, sans body (fallbacks Georgia / system) | 0–4px | Links only | No motion; light theme only; gold as fill with black text |

**If you must extend the palette** (e.g., charts or semantic status): derive muted, paper-compatible hues (low chroma, similar lightness to Faded Ink), test ≥3:1 against both backgrounds for marks and ≥4.5:1 for text, add them as named tokens, and document their role. Keep red reserved for action/blocking and gold for pending/advisory so the meaning carries across products.

**If you must swap fonts** (licensing/platform): replace by voice, not by look — a regular-weight optical serif for "speaks", a neutral grotesk for "explains", a matching mono for "labels". Re-check that `h2 ≤ 20ch` still reads well and that `34em` still lands near 70 characters.

---

## 11. Do / Don't quick reference

**Do**
- Take every color from semantic tokens; use opacity modifiers (color-mix) for tints.
- Set serif headings at 400; build hierarchy with size and space.
- Keep reading text ≤34em (articles 35rem) and never lighter than the muted token.
- Separate collections with 1px hairlines; close every ledger with a final rule.
- Use the house ease for everything: 150–350ms states, 600–800ms entrances.
- Reveal below-the-fold only; first-screen content renders immediately or uses a load-time rise.
- Give each new page a skeleton in its real layout.
- Use the 2px accent focus ring at 3px offset on everything focusable.
- Use Feather icons at 16–20px in `currentColor`.
- Keep content and core actions in HTML; enhance with JS.

**Don't**
- Add brand hues, flashing effects, or gradients; put gold in navigation or primary buttons.
- Add shadows to cards, buttons or frames.
- Put a label, kicker or number above a heading.
- Set measures in `ch`.
- Stack bottom padding onto the next section's top space, or add a third rhythm step.
- Hide first-screen content behind a scroll observer.
- `disabled` a button while its own action runs.
- Remove focus outlines without an equally visible replacement.
- Use route-level loading shells that hide the real HTTP status.

---

## 12. Reference implementation map (this repo)

| Concern | File |
|---|---|
| Tokens, base styles, prose, motion keyframes, reduced-motion | [`app/globals.css`](../app/globals.css) |
| Tailwind theme extension | [`tailwind.config.ts`](../tailwind.config.ts) |
| Font loading (self-hosted, trimmed) | [`app/layout.tsx`](../app/layout.tsx), [`app/fonts/`](../app/fonts/) |
| `cn()` with font-size group registration | [`lib/utils.ts`](../lib/utils.ts) |
| Pill buttons, `buttonRed` | [`components/ui/pill.ts`](../components/ui/pill.ts) |
| Section rhythm | [`components/ui/Section.tsx`](../components/ui/Section.tsx) |
| Meta row, tags, stat, figure, where-next, diagram | [`components/ui/`](../components/ui/) |
| Dense-app kit (buttons, fields, chips, ledgers, notices, dialogs) | [`components/studio/ui.tsx`](../components/studio/ui.tsx) |
| Loading system (progress line, skeletons) | [`components/loading/`](../components/loading/) |
| Reveal / motion | [`components/motion/`](../components/motion/) |
| Full normative spec | [`DESIGN.md`](../DESIGN.md), `.impeccable/design.json` |
