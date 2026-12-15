---
name: Vijay Akash M Portfolio
description: Warm paper, pitch black, crimson ink and selective gold foil, set like an engineer's printed monograph.
colors:
  warm-paper: "#f6f5f1"
  paper-surface: "#fbfaf7"
  bright-sheet: "#ffffff"
  hairline-rule: "#e4e1d9"
  press-ink: "#1a1815"
  faded-ink: "#575249"
  pencil-grey: "#6f6a5e"
  proof-red: "#dc143c"
  deep-proof: "#b20d2e"
  on-red: "#ffffff"
  night-paper: "#0a0a0a"
  night-surface: "#121212"
  night-sheet: "#181818"
  night-rule: "rgba(237, 235, 230, 0.12)"
  lamplit-ink: "#eceae3"
  faded-lamplit-ink: "#b4afa4"
  night-pencil: "#8d887c"
  night-red: "#ff1e27"
  bright-red: "#ff5d64"
  gold-foil: "#ffd700"
typography:
  display:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(2rem, 1.65rem + 2.4vw, 3.75rem)"
    fontWeight: 400
    lineHeight: 1.04
    letterSpacing: "-0.01em"
  h1:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(2rem, 1.4rem + 2.6vw, 3.25rem)"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.015em"
  h2:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(1.5rem, 1.15rem + 1.75vw, 2.25rem)"
    fontWeight: 400
    lineHeight: 1.12
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(1.375rem, 1.15rem + 0.9vw, 1.75rem)"
    fontWeight: 400
    lineHeight: 1.16
    letterSpacing: "-0.005em"
  h3:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(1.25rem, 1.1rem + 0.75vw, 1.5rem)"
    fontWeight: 400
    lineHeight: 1.2
  stat:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "clamp(1.75rem, 1.2rem + 2vw, 2.75rem)"
    fontWeight: 400
    lineHeight: 1
  lead:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1.05rem + 0.4vw, 1.25rem)"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.65
  prose:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.7
  caption:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0.02em"
  label:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0.05em"
  eyebrow:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0.05em"
  control:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: "1.25rem"
  studio-title:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "1.75rem"
    fontWeight: 400
    lineHeight: 1.25
  manuscript-title:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "2.75rem"
    fontWeight: 400
    lineHeight: 1.08
rounded:
  sm: "4px"
  md: "6px"
  DEFAULT: "8px"
  lg: "12px"
  full: "9999px"
spacing:
  "6": "1.5rem"
  "8": "2rem"
  "12": "3rem"
  "16": "4rem"
  "20": "5rem"
  "24": "6rem"
  "30": "7.5rem"
  "32": "8rem"
components:
  button-primary:
    backgroundColor: "{colors.night-red}"
    textColor: "{colors.lamplit-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "8px 24px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.proof-red}"
  button-primary-compact:
    backgroundColor: "{colors.night-red}"
    textColor: "{colors.lamplit-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "6px 20px"
    height: "36px"
  button-ghost:
    textColor: "{colors.press-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "8px 24px"
    height: "44px"
  icon-button:
    textColor: "{colors.faded-ink}"
    rounded: "{rounded.full}"
    size: "36px"
  nav-link:
    textColor: "{colors.faded-ink}"
    typography: "{typography.label}"
  nav-link-active:
    textColor: "{colors.press-ink}"
  progress-line:
    backgroundColor: "{colors.proof-red}"
    height: "2px"
  tag:
    textColor: "{colors.faded-ink}"
    typography: "{typography.eyebrow}"
    rounded: "{rounded.sm}"
    padding: "4px 10px"
  certification-issuer:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.faded-ink}"
    typography: "{typography.eyebrow}"
    rounded: "{rounded.sm}"
    padding: "4px 10px"
  certification-code:
    backgroundColor: "{colors.gold-foil}"
    textColor: "{colors.night-paper}"
    typography: "{typography.eyebrow}"
    rounded: "{rounded.sm}"
    padding: "4px 10px"
  input-underline:
    textColor: "{colors.press-ink}"
    typography: "{typography.body}"
    padding: "12px 0"
  figure-frame:
    backgroundColor: "{colors.paper-surface}"
    rounded: "{rounded.lg}"
  diagram-node:
    backgroundColor: "{colors.warm-paper}"
    textColor: "{colors.press-ink}"
    rounded: "{rounded.md}"
    padding: "16px"
  cms-input:
    backgroundColor: "{colors.bright-sheet}"
    textColor: "{colors.press-ink}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  cms-button-primary:
    backgroundColor: "{colors.night-red}"
    textColor: "{colors.lamplit-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "36px"
  cms-button-primary-hover:
    backgroundColor: "{colors.proof-red}"
  cms-button-secondary:
    textColor: "{colors.press-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "36px"
  cms-button-quiet:
    textColor: "{colors.faded-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "36px"
  cms-button-danger:
    textColor: "{colors.proof-red}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "36px"
  cms-button-small:
    padding: "0 10px"
    height: "32px"
  cms-nav-link:
    textColor: "{colors.faded-ink}"
    typography: "{typography.control}"
  cms-nav-link-hover:
    textColor: "{colors.press-ink}"
  cms-rail:
    backgroundColor: "{colors.night-paper}"
    textColor: "{colors.faded-lamplit-ink}"
    width: "240px"
  cms-rail-link:
    textColor: "{colors.faded-lamplit-ink}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  cms-rail-link-active:
    backgroundColor: "{colors.night-sheet}"
    textColor: "{colors.lamplit-ink}"
  cms-status-chip:
    textColor: "{colors.faded-ink}"
    typography: "{typography.eyebrow}"
    rounded: "{rounded.sm}"
    padding: "2px 6px"
  cms-status-chip-scheduled:
    backgroundColor: "{colors.gold-foil}"
    textColor: "{colors.night-paper}"
  cms-status-chip-published:
    backgroundColor: "{colors.press-ink}"
    textColor: "{colors.warm-paper}"
  cms-proof-mark-blocking:
    textColor: "{colors.proof-red}"
    rounded: "{rounded.full}"
    height: "20px"
  cms-proof-mark-advisory:
    backgroundColor: "{colors.gold-foil}"
    textColor: "{colors.night-paper}"
    rounded: "{rounded.full}"
    height: "20px"
  cms-gutter-mark:
    rounded: "{rounded.full}"
    size: "12px"
  cms-manuscript:
    width: "44rem"
  cms-margin:
    backgroundColor: "{colors.warm-paper}"
    width: "24rem"
---

# Design System: Vijay Akash M Portfolio

<!-- The Creative North Star, colour names and elevation stance were inferred from the built site because the owner was not available to confirm them. Rename them freely by rerunning /impeccable document. -->

## Overview

**Creative North Star: "The Engineer's Monograph"**

The site is set like a privately printed monograph about one engineer's work. It uses warm paper, press-black ink, and a serif headline voice in regular weight. Crimson acts like a proof mark; gold foil marks selected entries. Pages read top to bottom as chapters, lists are hairline-ruled ledgers, images are framed figures with captions, and the footer is a colophon that names its typefaces. Structure comes from type, hairlines and generous vertical rhythm.

The system is built for evaluation, not spectacle. It is calm, exact and literate, giving a technical reader room to judge the work. Body text stays quiet and within a reading measure, Fraunces headlines scale fluidly, and Geist Mono is reserved for things a reader scans or measures. Both themes are first-class: warm paper by day and pitch black at night, chosen by the visitor's system setting or the theme toggle.

Motion is restrained and editorial. On the first direct homepage visit in a tab, a black title leaf draws a crimson rule split by a gold lightning stroke and lifts away from the settled hero. On visits without the leaf, the hero headline rises as one balanced block from behind a mask. A hairline grows under the active link, and transitions ease out on the same curve. Between pages, a 2px red proof line draws along the foot of the top bar while the next page loads, and that page waits beneath it set in blind, so it fills in where it will stand. When a visitor asks for less motion, both entrances are skipped and the proof line waits in place.

**Key Characteristics:**
- Warm paper by day, pitch black at night, crimson for action and gold foil for distinction.
- Fraunces at regular weight speaks, Geist explains, and Geist Mono labels.
- Hairline-ruled ledgers replace cards, and tonal steps replace shadows.
- Actions are pills, figures have 12px corners, and labels have 4px corners.
- Pages use a 75rem (1200px) container on a 12-column grid with one 32px gutter, and a two-step rhythm: 96–128px opens a chapter, 64–80px continues one.

## Colors

Warm paper and pitch black ground the two themes. The supplied crimson and red values carry the same action role in each theme; gold is a separate foil accent used on small marks, never as text on paper. The semantic variables change with the theme without changing class names.

### Primary
- **Proof Red** (#dc143c; night: **Night Red** #ff1e27; `--color-accent`): links, the active-link hairline, the reading-progress bar, focus rings, text selection, and red proof marks. Its contrast is 4.57:1 on Warm Paper and 5.15:1 on Night Paper. Use plain ink for text on red-tinted backgrounds.
- **Button Red** (#ff1e27; `--color-button-red`): the fill of every pressable red control in both themes (public pills, the skip link and CMS buttons, all through `buttonRed` in `components/ui/pill.ts`), with **Lamplit Ink** labels (#eceae3; `--color-button-label`). The owner chose this pair; it measures 3.19:1, below the 4.5:1 AA minimum for 13px labels, so the label steps up to weight 500. It hovers to Proof Red (`--color-button-red-hover`), where the label measures 4.15:1.
- **Deep Proof** (#b20d2e; night: **Bright Red** #ff5d64; `--color-accent-hover`): the theme-mapped hover red. No current control uses it; every red control hovers to Proof Red (see Button Red).
- **On Red** (#ffffff; `--color-on-crimson`): white on Proof Red at 4.99:1, the text on theme-mapped red surfaces (`--color-accent-contrast`: the preview and announcement bars and text selection) in the light theme. At night they use Lamplit Ink (3.19:1 on Night Red), so text on red is never black.
- **Gold Foil** (#ffd700; `--color-foil`): the splash's lightning stroke, pinned-post stars and supplied certification-code tags. In the Studio it marks pending work and advice: scheduled articles and advisory proof marks (Components › Blog Studio). Pair it with Pitch Black (`foil-contrast`, 14.12:1); don't use bare gold text or lines on paper.

### Neutral
- **Warm Paper** (#f6f5f1; night: **Night Paper** #0a0a0a; `--color-bg`): the page background and browser theme colour. Night Paper is the supplied Pitch Black and also grounds the splash and the Studio rail in both themes.
- **Paper Surface** (#fbfaf7; night: **Night Surface** #121212; `--color-surface`): image wells, figure frames and code blocks.
- **Bright Sheet** (#ffffff; night: **Night Sheet** #181818; `--color-elevated`): the top layer, used for CMS fields.
- **Hairline Rule** (#e4e1d9; night: **Night Rule** rgba(237, 235, 230, 0.12); `--color-border`): every border and rule. It is decorative at 1.2:1 and is never the only visible edge of an input.
- **Press Ink** (#1a1815; night: **Lamplit Ink** #eceae3; `--color-text`): headings and primary text, at 16.2:1 and 16.45:1.
- **Faded Ink** (#575249; night: **Faded Lamplit Ink** #b4afa4; `--color-text-secondary`): body copy, leads and secondary controls, at 7.1:1 and 9.06:1.
- **Pencil Grey** (#6f6a5e; night: **Night Pencil** #8d887c; `--color-text-muted`): metadata and labels, at 4.9:1 and 5.61:1.

### Named Rules
**The Ink and Foil Rule.** Crimson marks actions, reading position and small proof marks. Gold distinguishes selected credentials and featured writing without competing with actions. Reserve the lightning motif for the title leaf.

**The Pencil Floor Rule.** Pencil Grey is the quietest neutral for text: 4.9:1 on Warm Paper and 5.61:1 on Night Paper. Anything lighter is a rule, not text.

## Typography

**Display Font:** Fraunces, with Georgia and serif fallbacks, self-hosted from `app/fonts` through `next/font/local`, pinned to weight 400 with its optical-size (`opsz`) axis kept. The roman is preloaded as `--font-fraunces` (`font-display`). The italic is a separate, non-preloaded file, `--font-fraunces-italic` (`font-display-italic`), used only by the About pull quote: `DeferredItalic` fetches it once that page has loaded and gone idle, and the quote borrows the roman face until then (it sits below the fold, so the swap is never seen).
**Body Font:** Geist, with system-ui and sans-serif fallbacks, self-hosted as `--font-geist-sans`.
**Label/Mono Font:** Geist Mono, with ui-monospace and monospace fallbacks, self-hosted as `--font-geist-mono`.
**Font files:** trimmed copies with their OFL licences beside them in `app/fonts`. Each keeps the latin range (Geist and Geist Mono also keep arrows and math signs) and only the weights the site sets: Fraunces 400, Geist and Geist Mono 400–600. Together they weigh about 126 KB, against 285 KB for the full families. Rule: a new weight or script means regenerating the file, not reaching for `font-bold`.

Fraunces gives headlines a literate, slightly soft serif voice without becoming bold. Optical sizing is automatic, so the hero uses a higher-contrast display cut as it grows toward 60px, while 20px headings get the sturdier text cut. Geist carries explanation cleanly at 17px. Geist Mono labels controls and data and is set in uppercase with open tracking. Headings use balanced wrapping; paragraphs, list items, quotes and captions use pretty wrapping. Leading opens as size falls: 1.04 for display, 1.08 for h1, 1.12 for h2, 1.16 for title, 1.2 for h3, then 1.55–1.7 for reading text.

The night theme compensates for light-on-dark halation. Body text gains 0.005em of tracking, Geist Mono steps up to weight 450, and article prose opens to 1.75 leading.

### Hierarchy
- **Display** (400, clamp(2rem, 1.65rem + 2.4vw, 3.75rem), 1.04, -0.01em): the home hero headline only. It scales with the viewport so the transition from the stacked layout to the desktop columns does not shrink the type.
- **H1** (400, clamp(2rem, 1.4rem + 2.6vw, 3.25rem), 1.08, -0.015em): page titles for case studies, articles, the writing index and the 404.
- **H2** (400, clamp(1.5rem, 1.15rem + 1.75vw, 2.25rem), 1.12, -0.01em, maximum 20ch): every home section title, including the About statement and the Contact heading (16ch).
- **Title** (400, clamp(1.375rem, 1.15rem + 0.9vw, 1.75rem), 1.16, -0.005em): featured project titles, one step above the ledger rows they lead.
- **H3** (400, clamp(1.25rem, 1.1rem + 0.75vw, 1.5rem), 1.2): ledger rows, capability and credential groups, the "All projects" heading, case-study block headings, word-valued stats, the italic pull quote and the footer tagline.
- **Stat** (400, clamp(1.75rem, 1.2rem + 2vw, 2.75rem), 1, tabular numerals): numeric figures only, always paired with a Caption label no wider than 22ch. Word values such as "Days → minutes" use H3 so they never overflow their column.
- **Lead** (Geist 400, clamp(1.125rem, 1.05rem + 0.4vw, 1.25rem), 1.55, maximum 34em): intros and summaries, one paragraph per page section. It is not used for running text.
- **Body** (Geist 400, 1.0625rem/17px, 1.65, maximum 34em): the default text style, including case-study narrative.
- **Prose** (Geist 400, 17px, 1.7 by day and 1.75 by night, maximum 35rem): article bodies, with Fraunces h2 and h3 inside.
- **Caption** (Geist 400, 0.8125rem/13px, 1.5, 0.02em): figure captions, fact values, the footer email and links, and the experience company line.
- **Label** (Geist Mono 400, 13px, 1.5, 0.05em, uppercase): buttons, navigation links and text actions. On Button Red it is set at 500.
- **Eyebrow** (Geist Mono 400, 0.75rem/12px, 1.4, 0.05em, uppercase): metadata such as dates, reading time and categories, plus tag chips, form-field labels, definition terms, diagram kind labels and footer column headings.
- **Studio title** (Fraunces 400, 1.75rem/28px, 1.25): Studio page titles (`PageHeader`), a fixed size rather than the fluid H1. Studio dialog and empty-state titles and the Studio wordmark also speak in Fraunces, at 18–24px.
- **Manuscript title** (Fraunces 400, 2.75rem/44px, or 2.25rem/36px below 640px, 1.08): the article's title as it is written in the Studio editor. The subtitle beneath it is Fraunces at 1.375rem/22px in Faded Ink.
- **Control** (Geist 400, 0.875rem/14px, 1.25rem leading): Studio only, for navigation, fields, tabs, ledger rows and notices; hints and row sublines drop to 12px. Beyond the Regular Weight Rule's list, and only inside the Studio, section headings take Geist 600, row titles Geist 500, the Desk's counts Geist Mono 500 and proof-mark counts Geist Mono 600.

### Named Rules
**The Regular Weight Rule.** Fraunces is always set at 400. Hierarchy comes from the fluid size scale and space, never from bold. The only heavier weights are Geist 500 for architecture-diagram node names, Geist 600 for `strong` and `h4` in prose, and Geist Mono 500 for labels on Button Red.

**The Three Voices Rule.** Fraunces speaks, Geist explains and Geist Mono labels. Mono belongs to things a reader scans or measures: controls, dates, counts, tags, code and technology names. Names, emails and places are sans.

**The Title-First Rule.** A heading is the first thing in its block. Metadata such as dates, categories and roles follows the title in a meta row, and no label, kicker or number sits above a heading.

## Layout

- **Page:** a centred container with a maximum width of 75rem (1200px). Side padding is 24px, rising to 32px from 640px and 48px from 1024px.
- **Home order:** statement → at a glance → Selected work → Experience → About → How I work → tools band → Credentials → Writing → Contact. The work leads and the person follows the proof. The index rail, mobile menu and footer index read the same order from `chapters` in `lib/site.ts`.
- **Grid:** 12 columns from 1024px with one 32px gutter. Two alignment lines run down every page:
  - **Column 4** is the ledger content line. Experience, writing, capability, credential, case-study and where-next rows put their meta or label in columns 1–3 and their content from column 4.
  - **Column 8** is the second-column line: the hero portrait, featured-project text, the About facts and the contact form start there.
  - Splits are 7/5 (hero; featured work, mirrored on alternate projects), 6 + 5 from column 8 (About, Contact), 3/9 (ledgers) and 4/8 (the at-a-glance strip). Below 1024px layouts stack, title first.
- **Vertical rhythm** (`components/ui/Section.tsx`):
  - A `chapter` section opens a part of the page with 96px above it (128px from lg). A `continue` section follows a related one with 64px (80px). Sections carry top space only, so gaps never double. On home, Work, Experience, About, Writing and Contact open chapters; How I work and Credentials continue About.
  - Every section heading sits 64px above its content, and a title and its intro are 16px apart.
  - Featured projects are 64px apart (96px from lg), and "All projects" opens 96px (128px) below them.
  - Case studies group their blocks into context, build and outcome ledgers. Blocks inside a group sit 80px apart (40px either side of the rule); each group closes with its own rule and the next opens 48px (64px) later.
  - The footer begins 120px below the last section and has 64px of internal padding.
- **Measure:** leads and body paragraphs stop at 34em (`max-w-measure`), about 70 characters of Geist at 17px, and h2 titles stop at 20ch. Measures are set in em because Geist's `1ch` is only about 0.66em; the old 68ch measure ran 90–100 characters. Articles centre a 44rem column for the back link, title, meta row, lead image and closing links, and the prose inside it stops at 35rem (`max-w-prose`), about 65–75 characters.
- **Fixed chrome:**
  - A 72px top bar uses `--header-height`.
  - An optional 40px announcement bar sits above it using `--banner-height`, which is 0 when hidden.
  - On the home page from 1360px, an index rail sits in the left margin, where content starts at least 48px clear of its marks. Below that width the margin can't hold it, so it hides.
  - Anchor jumps land the section heading 48px below the top bar: `scroll-padding-top` clears the bars, and each section's negative scroll margin cancels its own top space.
- **Breakpoints:** Tailwind's sm (640px), md (768px) and lg (1024px), plus 1360px for the index rail. Two components respond to their own width through container queries instead: the architecture diagram, and the top bar, whose thresholds are in rem so they follow the visitor's text size.
- **Adaptation:**
  - The hero fits the first screen at laptop heights: from lg its portrait never grows taller than the viewport allows (`.hero-portrait`), and from 640px to 1023px the portrait sits beside its facts at 5:7 (two grid tracks, one gap).
  - Ledger rows keep the title first in reading order. Their meta column moves beside it from sm (experience), md (capabilities, credentials, where-next rows) or lg (writing). Below sm, an experience row is content beside its icon (two tracks, one gap), never a twelve-column grid.
  - Twelve-column grids start at sm or later, where eleven gaps still fit at 200% text; below that, layouts use one or two tracks.
  - The footer is two columns on phones (Index beside Elsewhere), a tagline row over three equal columns from 768px, and 5/3/2/2 from 1024px.
  - The mobile menu sheet scrolls when the screen is short, such as at 200% zoom or in landscape.
- **Touch targets:** below lg every control offers at least a 44×44px hit area. Small marks keep their look and gain the area from `.tap-target`; buttons use `min-h-11`; footer list links get 44px rows.
- **Density:** comfortable and content-first. Ledger rows use 16–24px of vertical padding: 16 for facts and credentials, 20 for the project index, 24 for experience, writing, capability and where-next rows. Supporting columns stay narrow.

**The Hairline Ledger Rule.** Projects, roles, posts, capabilities, credentials, facts, where-next links and footer links are ledgers. Each uses full-width rows separated by 1px Hairline Rules and ends with a final rule, never a card grid.

**The Two Lines Rule.** Ledger content starts on column 4 and second columns start on column 8, across one 32px gutter. A new section aligns to these lines instead of inventing its own split.

## Elevation & Depth

The system is flat and ruled. Depth comes from three tonal steps: Warm Paper, Paper Surface and Bright Sheet by day, and Night Paper, Night Surface and Night Sheet at night. The at-a-glance strip, the tools band and the architecture-diagram panel sit one full step up, on Paper Surface, bounded by hairlines; diagram nodes step back down to Warm Paper inside the panel. Separation comes from 1px hairlines, not cast shadows.

**Shadow Vocabulary**
- **Subtle** (`0 1px 2px rgba(0,0,0,0.04), 0 8px 24px -12px rgba(0,0,0,0.12)`): only for elements that genuinely float over content, such as the project thumbnail that appears on hover in the project index and the CMS sign-in card.

**Scrolled header:** after 24px of scroll, the top bar gains a hairline bottom border, a 94% paper veil (`.bg-veil`, a `color-mix` of the page colour) and a 12px backdrop blur, so passing images never bleed through the navigation.

**The Flat Paper Rule.** Surfaces never float. To separate areas, use a hairline or a tonal step. The subtle shadow belongs only to elements that hover over other content.

## Shapes

- **Pills (9999px):** primary, compact and ghost buttons, icon buttons and status badges.
- **Large corners (12px, `lg`):** visual content such as figure frames, project images, the hero portrait, the architecture diagram and article lead images.
- **Default corners (8px):** code blocks and the floating project preview.
- **Medium corners (6px, `md`):** diagram nodes and every CMS control.
- **Small corners (4px, `sm`):** tag chips and inline code.
- **Lines:** borders are always 1px Hairline Rule. The only heavier lines are the 2px red rule beside pull quotes and the 2px reading-progress bar.
- **Images:** clip them to their frame's corner radius and crop them with `object-cover`. Never mask them into circles or organic shapes.

**The Pill-for-Action Rule.** On the public site, anything that can be pressed is a pill. Visual content gets 12px corners, and labels get 4px. CMS controls use 6px corners throughout to stay dense.

## Components

Kicker labels above headings and capability numbers were removed in the typeset pass; the Title-First Rule keeps them out. Chapter numbers 00–07 on the index rail and in the mobile menu, and project-index numbers 01–06, remain from an earlier pass and should not spread to new surfaces. Case-study approach steps and "Fig. NN" figure numbers stay numbered because their order and references carry meaning.

### Buttons
*Red pills that say exactly what they do.*
- **Primary** (the hero's "View work" and "Get in touch", the menu's "Get in touch", "Send message", "Try again", "Back home"): Button Red fill (`--color-button-red`), Lamplit Ink text (`--color-button-label`) in both themes, Label type at weight 500, pill shape, 24px horizontal padding and a 44px height that grows only if the label wraps. A 1px transparent border gives it the same box as a ghost pill beside it (and becomes a real edge in forced colours). Hover deepens the fill to Proof Red (`--color-button-red-hover`) and focus shows the 2px red ring. While its action runs, the button keeps full contrast, its label switches to the progress verb ("Sending…", "Trying again…") and the cursor shows progress; it is never dimmed.
- **Compact primary** (top-bar "Get in touch"): the primary style at 36px tall with 20px horizontal padding, level with the top bar's icon buttons and inside a 44px hit area. It shows once the bar has room (a 35rem container query, about 640px at default text size); the menu sheet carries the same action.
- **Shared styles:** primary, compact and ghost pills come from one definition, `pill` in `components/ui/pill.ts`; compose it with `cn()` for placement or state rather than copying the class string.
- **Ghost:** transparent, with a 1px Hairline Rule border and Press Ink text, in the primary pill's 44px box. On hover, the border darkens to Pencil Grey.
- **Icon button** (theme toggle and menu open/close): a 36px circle with a 1px hairline border and a 16–20px Feather icon in Faded Ink, inside a 44px hit area. On hover, the icon turns Press Ink and the border darkens to Pencil Grey.
- **Magnetic drift:** the hero buttons drift up to 6px toward the pointer on a spring (stiffness 200, damping 18) and stay still when reduced motion is requested.
- **Text action** ("Read case study →", "All writing →", "← All writing", "← Selected work", "Résumé (PDF) ↓"): Label type with a 16px Feather icon. On hover, the text turns Press Ink or Proof Red and the arrow moves 4px in its direction.
- **Outlined pill** (case-study "Source code" and "Live site"): the ghost button with a 16px Feather icon before its Label, so the destination is named, not just pictured.

### Links
- **Inline prose link:** Proof Red with a 1px underline offset by 3px.
- **Footer and index links:** Faded Ink caption text that turns Press Ink on hover. The footer index lists the home chapters, except that Writing leads to the writing index.
- **Résumé and contact access:** "Résumé (PDF)" appears in the hero actions, the mobile menu (beside a "Get in touch" pill, within thumb reach), the Contact column under the social icons, and the footer under the email. Beside the email it underlines on hover the same way. Case studies end with "Discuss this project → Get in touch".

### Tags and Badges
*Quiet mono chips for technologies and topics.*
- **Tag:** Eyebrow type in Faded Ink, a 1px Hairline Rule border, 4px corners and 4px × 10px padding. Tags have no fill and no hover state.
- **Badge** (Internship): red Eyebrow text in an unfilled pill with a 40% red border and 2px × 10px padding. A pinned post's "Featured" marker leads its meta row with a black-edged gold star and an ink label.
- **Certification badges:** a 4px Paper Surface chip pairs the issuer name with a decorative red Feather rosette. A supplied credential code (such as AZ-900) gets its own gold foil tag with black lettering. The chips wrap under the title and use only CMS values; they are not buttons or verification marks.

### Inputs
- **Underline field** (contact form): transparent with only a 1px Pencil Grey rule on the bottom edge (the field's only boundary, so it clears 3:1). It uses 12px vertical padding, Body type in Press Ink, Pencil Grey placeholder text and an Eyebrow label above. The message field starts at 128px and resizes vertically.
  - On focus, the rule turns Proof Red and a 1px inset line thickens it to 2px without moving anything, and the caret turns red. This underline replaces the focus ring, which still draws in forced colours.
  - Limits: name 100, email 254 and message 5,000 characters; a counter appears under the message from 4,500.
  - Validation runs on submit, after trimming: each failing field gets a red rule, `aria-invalid` and a specific Caption message under it, and focus moves to the first one. Messages clear as the visitor types.
  - Sending: the button keeps focus and reads "Sending…" (`aria-disabled`, never `disabled`, plus an in-flight lock), and the status line announces "Sending your message…". After 20 seconds the attempt times out.
  - Failures name the cause and the way forward (offline, timed out, rate-limited, service error), keep the message, and end with the email address as a link.
  - Without scripts the form posts to `mailto:`, so Send opens the visitor's mail app instead of putting the message in the URL.
  - Validation is native `required` and email checks, with status text beside the submit button announced through `aria-live="polite"`.
- **Studio field** (`inputClass`, `selectClass` and `Field` in `components/studio/ui.tsx`): Bright Sheet fill (Night Sheet at night), a 1px hairline border, 6px corners, 8px × 12px padding and Control type in Press Ink with Pencil Grey placeholders; selects are 36px tall. Hover darkens the edge to 70% Pencil Grey. Focus turns the edge Proof Red and a 1px red ring thickens it to 2px in place of the offset focus ring; an invalid field keeps the red edge. `Field` sets its label above in Eyebrow type (uppercase, Pencil Grey), with an optional mono counter at the right that turns red when out of range, and a 12px hint in Pencil Grey or error in Proof Red below.

### Navigation
- **Homepage splash:** a decorative Fraunces title leaf on Pitch Black in both themes, with a mono descriptor below an original red-and-gold lightning rule. The rule draws left to right over 600ms without flashing, the title holds, and at 1.4s the leaf lifts away over 500ms, about 1.9s in all. It replaces the ordinary hero entrance on that load, so the hero renders in place and never waits for hydration or another asset to reveal it. A tap, keypress, or scroll dismisses it immediately. Repeat loads in the same tab, anchor links, client-side navigation, reduced motion, forced colours, printing, and visits without scripts or session storage skip it.
- **Top bar:** fixed, 72px tall and container-width. On the left, the name is set in 18px Fraunces beside a 6px red dot that grows 1.25× on hover.
  - Four Label links in Faded Ink, in page order (Work, Experience, About, Writing), show while the bar can hold them beside the name and actions: a 42.5rem container query, about 768px at default text size. With larger text the same query hands them to the menu button at any width, so the name is never squeezed. On the home page the link for the chapter in view turns Press Ink, and a 1px red underline grows beneath it over 300ms. How I work and Credentials count as About, and the marker clears at the top of the page and at Contact. Elsewhere the link for the current part of the site is marked (Work on case studies, Writing on articles), and Writing leads to the writing index.
  - On the right are the theme icon button, the compact primary button and, whenever the links are hidden, the menu icon button. On a very narrow bar (large text on a phone) the theme toggle moves into the menu sheet and the red dot drops; the name wraps to as many as three lines rather than being cut.
  - A 2px red reading-progress bar runs along the bottom edge. A CSS scroll timeline drives it where supported; elsewhere the bar writes the same transform once per frame. Either way the top bar only re-renders when it crosses the 24px scrolled threshold, and the line keeps tracking under reduced motion.
- **Skip link:** the first tab stop. "Skip to content" appears on focus as a compact Button Red pill at the top left.
- **Mobile menu:** a full-screen Warm Paper sheet whose header sits exactly over the top bar: the name and red dot link home, and Close takes the menu button's place. It opens at any width where the menu button shows, including desktop widths with large text. Chapter links use H3 Fraunces in hairline-divided rows, fading in 40ms apart. Its actions row holds "Get in touch", "Résumé (PDF)" and the theme toggle (the sheet covers the top bar's). Social links use Label type at the bottom, with full names ("X / Twitter"). The links centre when the screen has room and the sheet scrolls when it doesn't. Opening it moves focus to Close; Tab cycles inside the sheet; Escape or Close returns focus to the menu button the moment the sheet starts to fade, and the fading sheet is inert. The root keeps a stable scrollbar gutter, so nothing shifts when the sheet locks scrolling. The menu button is a link to the footer index (`#site-index`), so it still leads somewhere without scripts.
- **Footer (colophon):**
  - Phones use two columns, with Index beside Elsewhere. From 768px the tagline takes its own row over three equal columns, and from 1024px the columns split 5/3/2/2.
  - The tagline is set in H3 Fraunces with the email and "Résumé (PDF)" beneath it.
  - Index, Elsewhere and Colophon columns have Eyebrow headings, and their links are 44px rows below lg.
  - A hairline-ruled base line holds the copyright and "Back to top".
- **Index rail:** home page only, from 1360px. It is fixed in the left margin. The number and dash are the link; the label is an overlay on paper that appears on hover or keyboard focus and never takes hit area from the page.
- **Not found:** unmatched URLs and missing case studies or posts render the same 404 inside the top bar and footer, so a broken link still offers the index and a way home.

### Ledger rows (signature pattern)
- **Project index row:** a hairline top rule, 20px vertical padding, an H3 Fraunces title, a caption-sized mono category from 640px and a 20px Feather up-right arrow.
  - On hover, the title and arrow turn Proof Red and the arrow moves 2px up and right.
  - From 1024px, a 176px thumbnail preview with 8px corners and the subtle shadow fades in over the row's own category, which steps aside. It never covers another row's text.
- **Featured project:** the image link repeats the title link's destination, so it is left out of the tab order; keyboard focus moves title → "Read case study" on both mirrored layouts. Its year and category follow the title in a meta row.
- **Experience row:** a native `<details>` row, so every role's outcomes are in the page and open without scripts; `name` keeps one role open at a time where supported. The role and company lead the summary; from 640px the period takes the meta column (1–3) and the role column starts on column 4. On hover, with a pointer that can hover, the role turns Proof Red. Outcomes use red dash bullets aligned to the role column on the same grid. Where the browser can animate to auto height the panel eases open over 350ms (`.ledger-details`); elsewhere it toggles instantly. The plus icon turns 45° into a red close mark.
- **Writing row** (`WritingRow`): the H3 title (red on hover) leads, followed by a meta row (Featured, date, reading time), a Body excerpt in Faded Ink and topic labels. From lg the meta row moves into columns 1–3.
- **Capability and credential rows:** the group title in H3 Fraunces takes the meta column and its blurb, tools or entries the content column, split from 768px. Credential entries inside a group are divided by hairlines.
- **Where-next row** (`NextRow`): ends case studies ("Next project", "Related reading", "Discuss this project → Get in touch") and articles ("Related case study", "Next article", "All writing"). It sets the relation in Eyebrow type in the meta column and the destination in H3 Fraunces with a Feather arrow, as ruled rows rather than cards.

### Figure frame
*Images presented like plates in a book.*
Figure frames use 12px corners, a 1px hairline border and a Paper Surface well. Images are cropped with `object-cover`; in the night theme, illustrations step down to 90% brightness so a light figure doesn't glare. The caption below uses Caption type in Pencil Grey and can include a red mono "Fig. NN" number when it describes a real figure. On featured-project images the number sits on a small solid paper chip (`bg-bg`) so it stays legible over any illustration. Decorative lead images (article covers) carry empty alt text; the title already names them. First-screen images (the hero portrait and case-study and article covers) load eagerly at high fetch priority (`loading="eager"`, `fetchPriority="high"`), not with next/image's `priority`: React already preloads them, and `priority` adds a second preload on hydration that the browser reports as unused. Any other picture fades in over its breathing well once it arrives (see Loading). Next's dev-only "add priority" advisory for these images is expected. Every image goes through Next's optimizer: a `srcset` of WebP widths resized on demand by sharp and cached for 30 days. Each `sizes` value subtracts the page padding (`calc(100vw - 3rem)` on phones), so a phone gets the next width down.

### Architecture diagram (signature component)
*The site's most specific artefact: how each system actually flows.*
- **Panel:** Paper Surface with 12px corners and a hairline border, and 24px padding that increases to 32px from 640px.
- **Nodes:** 6px corners, a hairline border, Warm Paper fill and 16px padding. Each node stacks:
  - a kind label in Eyebrow type, using Proof Red for model nodes and Pencil Grey for others;
  - a node name in Geist 500 and Press Ink, with balanced lines;
  - a caption-sized mono sublabel in Faded Ink.
- **Layout:** the pipeline stacks by default and runs as a row only when its panel gives every node about 8.25rem. In a row, nodes share equal grid columns with 24px gaps, and each Feather chevron sits centred in the gap after its node, so the last node is as wide as the rest. Container queries flip it at 37rem for up to four nodes and 47rem for five, and longer pipelines always stack. Stacked nodes are capped at 24rem and the chevrons point down. Data stores sit below a hairline as small node chips.
- **Accessibility:** the panel is hidden from assistive technology because the preceding paragraph describes the same architecture.

### Stat block
A Fraunces figure sits above a Caption label in Faded Ink, no wider than 22ch. Numeric values ("4+", "30%", "3") use Stat with tabular numerals; word values ("Days → minutes", "Deduplicated") drop to H3 and may wrap. Stat blocks appear in the at-a-glance strip and case-study Impact sections.

### Meta row
*Facts that follow a title.* `MetaList` (`components/ui/MetaList.tsx`) sets dates, categories, roles and reading time in Eyebrow type under the case-study and article titles, and sets role and availability under the hero lead.
- **Separators:** a centred "·" for headers, or a 24px hairline in the hero (`separator="rule"`). Each separator sits in its item's leading gutter inside a clipped row, so a wrapped row never starts or ends on one.
- **Colour:** items are Pencil Grey by default. Only the category takes Proof Red.

### Pull quote and prose
- **Pull quote:** italic Fraunces at H3 size (`font-display-italic`) in Press Ink, with a 2px Proof Red rule on the left and a 24px indent. Inside articles, the same rule uses a 20px indent with italic body text.
- **Article prose:**
  - Prose type in Faded Ink, with 1.4em between blocks.
  - Fraunces headings in Press Ink at 1.2 leading and -0.01em: h2 at 1.5rem and h3 at 1.25rem, both with 2.2em above. The article page shifts stored headings so the first level is h2 (`normalizeHeadings`), so the outline never jumps from the h1 to an h3.
  - `h4` in Geist 600 and Press Ink.
  - `strong` in Press Ink at 600.
  - Unordered lists marked with 6px red dashes.
  - Code blocks on Paper Surface with a hairline border, 8px corners, 14px Geist Mono and 1.55 leading. Each is rendered as a focusable region labelled "Code sample" (numbered when an article has several), so keyboard users can scroll a block that overflows on a phone.
  - Inline code with 4px corners.
- **Legacy classes:** `.blog-intro`, `.blog-highlight` and `.blog-serial` exist only for migrated posts. Do not extend them. `.blog-highlight` is set as semibold Press Ink, not red, so emphasis never reads as a link.

### Tools band
A full-bleed strip between hairlines repeats the skills list as a slow marquee. Items fade in and out at the band's edges; from 1360px the fade starts past the index rail on both sides, so nothing moves beneath its marks. It pauses on hover, on keyboard focus inside it, and from a Pause/Play text control beside its label (`MarqueeToggle`, 14px icon), because moving content must be stoppable. The label row wraps at large text sizes, so the control stays on screen, and a paused or static band drops its `will-change` layer. Under reduced motion it stops entirely and becomes a wrapped list in the container, so every skill stays visible.

### States and resilience
- **Error pages:** a failed page renders `ErrorState` inside the site chrome: an H1 that names the failure, a Lead explaining it wasn't the visitor's doing, "Try again" (re-fetches the server render) and "Back home", plus a mono reference for the logs. If the chrome itself fails, the same state stands alone and retries with a full reload (`app/error.tsx`, `app/global-error.tsx`).
- **Not found:** missing routes and slugs share one 404 inside the chrome.
- **Empty content:** sections with no entries (work, experience, capabilities, credentials, writing preview, tools) don't render; the writing index says so instead. A project without an image keeps its empty frame, and cleared settings (headline, email, social links, résumé) fall back or hide rather than leaving empty links.
- **Long content:** headings and meta items wrap at any character when they must, grid and flex children carry `min-w-0`, long stat figures drop to H3, and article images and tables stay inside the column.
- **Without scripts:** all text is visible, experience rows open natively, the menu button leads to the footer index, the form falls back to `mailto:`, the system dark theme applies, and the theme toggle stays hidden until it can work (`data-requires-js`).
- **Failing scripts:** the head script arms reveals with `.js`, but removes it after 3 seconds if the app hasn't hydrated (`data-hydrated`), so a blocked or stalled bundle never leaves content invisible.
- **Forced colours:** filled pills gain a real border, and the current-section cue becomes an underline.
- **Print:** every revealed block prints at full opacity, whether or not it was ever scrolled into view.
- **Line breaks:** the hero statement binds a dash to the word before it, so a line never starts with "—".
- **Not-found titles:** both 404 routes set "Page not found" as the document title.
- **Caching and metadata:** pages render on every request, so CMS edits, scheduled posts and timed announcements appear at once. They're sent `private, no-cache` instead of Next's default `no-store`, so browsers revalidate them but can still restore them from the back/forward cache. Metadata resolves before the page streams for every visitor (`htmlLimitedBots` in `next.config.mjs`), keeping the title, description and Open Graph tags in `<head>`.
- **Browser bar:** the `theme-color` meta follows the theme in use, including a manual switch, by copying `--color-bg` after each change.
- **Text size:** from 320px up, every page holds at 200% text without sideways scrolling; the top bar hands work to the menu rather than cutting the name.
- **Loaded on demand:** Framer Motion's animation features load after hydration (only the menu sheet and the hero buttons' drift use them), and the mail client loads when the contact form is first focused.

### Loading
*A page that takes a moment is set in blind until it arrives.*
One loading system serves the site and the Studio (`components/loading`). A page that arrives within 100ms shows none of it; one that arrives within 300ms shows only the line.
- **Proof line** (`NavigationProgress`): the reading line's twin, 2px of Proof Red along the foot of the top bar (the 56px bar in the Studio), above the page and any overlay. Same-site links, GET forms (search and filters) and back/forward start it. From 100ms it draws on one curve, an exponential approach to 94% plus a slow crawl, ever slower but never still, so a slow page never looks stuck. Once the new address is in and nothing is still preparing the page, it runs out to the edge and lifts off the rule over 500ms. The landing is noticed in the commit that brings the page, so the line never starts on a page that is already in. After 15 seconds it stops waiting and fades where it stands, rather than claim an arrival. The reading line hides while it draws.
- **Pages set in blind** (`PendingPage`, `SiteSkeletons`, `StudioSkeletons`): from 300ms, the page on its way covers the one being left as its skeleton, under the top bar on the site and beside the rail in the Studio. Going to or from the editor, which brings its own bar, it covers the bar's row too; the page left decides this, so the cover keeps its reach as the next page lands. A skeleton is its page in blind: the same container, paddings, grid lines, rules and figure frames. Chrome shows as itself (back links, fixed page names, section heads, column and field labels); content waits as bars.
  - A bar (`Bone`) is 0.62em tall and centred in the line box of the real text style, so a skeleton paragraph stands exactly as tall as the real one. Text known before the page arrives is set in its real lines as transparent ink over bars (`TextBone`), so it wraps where the page will: the home hero, from settings, and the header a link carries.
  - **Headers travel with their links** (`pageHeaderData` in `lib/page-header.ts`): links to articles and case studies carry the page's title, lead, meta row, topics and link pills, and Studio links to the editor carry the article's title. The skeleton sets them in the real components (`MetaList`, `Tag`, the pill), so the title, the rows under it and the figure stand exactly where the page will put them. The article page and its links share one `articleMeta`, so the two never disagree. Without a header (back and forward, forms, typed addresses), the skeleton sets a typical title, meta row and topics.
  - Bars take 8% ink and figure wells 4%, and both breathe over 1.8s; there is no shimmer sweep.
  - The skeleton dissolves in the commit that brings the page, from wherever its 250ms fade-in has got to, over up to 200ms, so a page that lands early never makes it flare up first. The page's own entrances (`.rise-in`, the hero statement and the scroll reveals already in view) end at once (`settleEntrances`): the dissolve is its entrance. A sheet still under half strength when the page lands had barely begun to show (`data-faint`): it fades the same way, but the page keeps its own entrances.
  - A change to the search alone (tabs, filters, search) keeps the page in place and shows only the line. A skeleton that renders before scripts run waits 400ms before fading in, so a quick first load never flashes one. Assistive technology hears what is loading ("Loading the article…") instead of meeting the bars.
- **Pictures** (`RevealImage`, `RevealImg`): a picture that loads after its page sits in its well, which breathes at 4% ink until the picture arrives and fades in over 500ms. First-screen images paint at once.
- **The editor:** while the manuscript editor starts, its toolbar and page are set in blind at their real geometry and the proof line waits for it, so the editor opens without a jump. Its bar's controls are boxes at their measured widths for a draft.
- **Submitting:** Studio searches and the article filters submit through `next/form`, so the shell stays in place and the search field clears once its search is under way. A form's own submit (`PendingSubmit`) keeps focus while it posts and names its progress (see Busy and unavailable).
- **Reduced motion, forced colours and print:** under reduced motion the line waits a third of the way along, fading in and out over 150ms, overlays appear and clear without travelling, and bars hold still. In forced colours bars take GrayText and the line Highlight. Printing hides the line and any overlay.
- **No route-level loading files:** a `loading.tsx` above a page that can 404 or redirect makes Next stream its shell with a 200 status, and beside a list filtered through the URL it flashes on every change. The client skeletons keep the real status and the page in place.

### Announcement bar
A 40px full-width bar is fixed above the top bar. It uses Caption type, a centred one-line message, an optional underlined link and a dismiss button. The accent variant belongs to the system: theme-mapped red with white text by day and Lamplit Ink at night. The info, success and warning variants use off-palette Tailwind blue, emerald and amber.

### Blog Studio (owner-only CMS at /admin)
*A manuscript desk: every article is a page being proofed, and its margin does the work.*

The Studio uses the monograph's own materials: a Pitch Black rail, Warm Paper or Night Paper work areas, hairline ledgers instead of cards, Fraunces where a page or the article itself speaks, Geist for navigation, fields and running text, and Geist Mono for buttons, labels and data. Its kit is `components/studio/ui.tsx` (`buttonClass`, `inputClass`, `selectClass`, `labelText`, `Field`, `PageHeader`, `Section`, `StatusChip`, `ProofMarks`, `EmptyState`, `Notice`, `ledgerHead` and `ledgerCell`); `components/admin/ui.ts` only re-exports older names from it for the portfolio forms. The proof-mark styles are in `app/globals.css` (`.proof-mark`, `.manuscript .proof-gutter`, `.proof-flash`).

- **Rail:** a 240px Pitch Black rail, fixed from 1024px, is a `.dark` island, so it reads the night tokens in both themes. Its 56px head sets "Studio" in 20px Fraunces beside a 6px red dot. Links are Control type in Faded Lamplit Ink with 16px Feather icons in Night Pencil, grouped under Eyebrow headings (Publishing, Library, Portfolio, System) 20px apart, with 6px corners and 8px × 12px padding. Hover lays a Night Surface step under a link; the current page (`aria-current="page"`) sits on Night Sheet in Lamplit Ink with its icon in Night Red (4.62:1). The foot holds View site, the theme toggle, Log out and a mono "Signed in as" line. Below 1024px the same rail opens as a 288px drawer (at most 85% of the screen) over a 60% black scrim, and Escape closes it.
- **Top bar and pages:** a 56px sticky bar on the page's paper, ruled underneath, holds article search (a 36px Studio field with a Feather search icon, 224px wide and 288px from 1024px; an icon link below 640px) and New article at the right. Pages sit in a centred 72rem (1152px) column with 16, 24 and 32px side padding and 32px (40px from 1024px) above. The article editor is full-bleed and brings its own bar.
- **Desk:** the title with today's date beneath, plus a quiet Continue link (see Navigation) to the most recently edited unpublished article. Then one status ledger line between two hairlines: Drafts, In review, Ready, Scheduled and Published as Pencil Grey Eyebrow labels with 16px Geist Mono counts at 500, 32px apart, each opening the filtered article list. In review adds a red note when changes are requested, and Scheduled leads with the pending-work dot (8px Gold Foil edged in Pitch Black), one of the two places gold may sit in navigation. Below, a 12-column grid from 1024px splits 7/5 with 40px gaps: Proofs to clear (up to six articles with their marks, lead finding and status) fills the left, and the right column holds two separate sections, On the press (the scheduled queue by date, in Geist Mono with the time beneath) and then Recently published. Recently updated and Activity follow in the same split.
- **Articles:** status tabs with mono counts; a filter row (search, then category, type, updated and sort selects, which fold behind a Filters toggle below 1024px); then a ledger table of a selection column, the title (with its mono slug and content type beneath, and the black-edged gold star when featured), status, proof marks, category, words and date, with quiet 32px row actions ending in Delete, whose icon alone turns Proof Red on hover (a never-published draft confirms in one step; a live, scheduled or once-published article asks for its permalink, typed). Ticking a row docks a bulk-action bar (Archive, Set category) to the foot of the screen without moving the rows.
- **Calendar:** a hairline month grid from 768px, and a day-by-day agenda below it. Scheduled articles are Gold Foil entries with their time in Pitch Black, published ones are ink with a Feather globe, and today is an ink-filled circle.
- **Buttons** (`buttonClass(variant, size)`): 6px corners and Label type (Geist Mono 13px, uppercase, 0.05em), 36px tall with 14px side padding, or 32px with 10px (`sm`); icon buttons are 36px or 32px squares with a 16–20px Feather icon.
  - **Primary:** Button Red with Lamplit Ink labels at 500, hovering to Proof Red, through the shared `buttonRed`. The owner pinned this pair; its 3.19:1 label contrast is the owner's choice.
  - **Secondary:** a hairline edge and Press Ink label; hover darkens the edge to Pencil Grey over a Paper Surface step.
  - **Quiet:** no edge and a Faded Ink label; hover lays Paper Surface and turns the label Press Ink.
  - **Danger** (Unpublish, Archive, Delete): a Proof Red label and a 50% red edge; hover strengthens the edge and adds a 10% red tint.
  - **Busy and unavailable:** a button whose action is running keeps focus and full strength: it is `aria-disabled` behind a click guard, shows a progress cursor and names its progress (Saving…, Sending…, Scheduling…, Working…, Restoring…, and Creating… on Create draft). An icon button keeps its icon, which breathes, and names its progress to assistive technology instead ("Duplicating “Title”…"). Real `disabled`, faded to 50% with a not-allowed cursor, is kept for when there is nothing to do, such as Update or Save changes with no edits to apply and Schedule with no time set.
- **Navigation** (`navLinkClass`): wayfinding is set as words, not buttons: Control type in Faded Ink, turning Press Ink on hover, with a 16px Feather icon 6px from the text. The back links (Articles on New article, All projects, All series) lead with a left arrow; the Desk's Continue carries an edit icon, the article's title (truncated at 22rem) and a trailing arrow. The rail's links and View site, the tabs, and the Desk's 12px section links (All articles, Calendar, All activity, each with an arrow) speak the same way.
- **Status chips** (`StatusChip`): 4px corners, a 1px edge, 2px × 6px padding, and Eyebrow type set solid in uppercase after a 12px Feather icon. Draft has a hairline edge and Faded Ink, In review a 60% Pencil Grey edge, Changes requested a 60% red edge and red text, Ready a 50% ink edge, and Archived a hairline and Pencil Grey. Two chips are filled: Scheduled in Gold Foil with Pitch Black lettering, and Published in Press Ink with paper lettering. Media's Live and No alt text chips and a series' Published and Hidden chips use the same vocabulary.
- **Ledgers and tabs:** lists are ledgers, never cards. A `Section` heading row sets Control type at 600 over a hairline, with an optional 12px text link and arrow at the right; rows close with hairlines at 10–12px vertical padding, titles turn red on hover, and times are mono. Tables use `ledgerHead` (Eyebrow mono uppercase in Pencil Grey over a hairline, 8px vertical padding) and `ledgerCell` (12px vertical padding over a hairline); rows lay Paper Surface on hover, and secondary columns drop out as the screen narrows. Status filters, Settings sections and the margin's sections are tabs in Control type with a 2px Proof Red underline on the current one.
- **Notices, empty states and dialogs:** a `Notice` is a 6px hairline box on Paper Surface with a Feather icon; an error swaps in a 50% red edge on paper and a red icon, and is announced as an alert. An `EmptyState` centres a 20px Fraunces title, a short Faded Ink explanation and one action. A confirmation (`ConfirmDialog`) is a 28rem Paper Surface panel with 12px corners over a 50% black scrim, with a Fraunces H3 title, Cancel and a Button Red confirm; a destructive one adds a red warning icon beside its title.
- **Floating layers:** menus, the selection and colour popovers, the bulk-action bar and dialogs are Bright Sheet or Paper Surface with a 1px edge (Pencil Grey on the bulk-action bar, a hairline elsewhere) and 6px corners (dialogs 12px); the drawer and the margin sheet keep the rail's and the page's surfaces. Their Tailwind `shadow-lg` and `shadow-xl`, inherited from the earlier CMS's dialogs and popovers, sit outside the Shadow Vocabulary and are not part of the system.

**Proof marks (signature).** Every check the Studio runs becomes a mark. A blocking problem is a Proof Red ring (a 2px edge round an empty centre, with a red count); advice is a Gold Foil coin edged in 1px Pitch Black with a Pitch Black count. On Warm Paper the edge is what shows, since gold alone measures 1.29:1. Counted marks (`ProofMarks`) are 20px circles (wider for two-digit counts) with 12px Geist Mono numerals at 600, and an article with no marks reads "Clear" beside a check in Pencil Grey. The same two marks appear in the Desk's Proofs to clear, the Articles list's Proofs column, the margin's Proofs tab (and the Margin button that opens it below 1280px), each margin entry (a 12px mark without a count) and the manuscript's gutter. Tab and button counts show only the graver mark: red while anything blocks, gold once only advice remains. Every set of marks also states its meaning as text ("2 blocking, 1 suggestion"), and in forced colours each mark keeps its fill and gains a 2px system-colour edge.
- **Gutter marks:** 12px marks in the manuscript's left gutter, 12px clear of the passage they concern and centred on its first line: the title, the body, headings, images and links. Each is a real button with a 44px hit area, named by its findings ("Blocking: … Show it in the margin."), and choosing it opens the margin on the Proofs tab at its entry. A flagged link also carries its mark in the line: a red wavy underline when it blocks, a Gold Foil underlay when it advises.
- **Margin entries:** Blocking and Suggestions groups under Eyebrow headings with their counts. Each entry is a full-width row button: the mark, the finding in Control type and what it concerns in Eyebrow mono ("Heading 2 in the body"), with an arrow that appears on hover or focus. Choosing one opens the field's tab, or returns to the passage, and scrolls it to the centre of the screen.
- **Marking:** the field, passage or entry that a mark leads to eases into a 28% Gold Foil tint and, from 900ms, settles back over 1.2s on the house ease: one highlight, never a repeating flash. Under reduced motion the jump is instant and the tint appears and clears without fading.

**Manuscript with a working margin.** The editor (`/admin/articles/:id`) is full-bleed. Its 56px sticky bar holds the back arrow, the status chip and a save-state line in Eyebrow mono (Pencil Grey, or Proof Red when saving needs attention), then Preview, Save, the screen's one primary action (Publish, Update, Save changes, Restore or Back to draft) and a More menu.
- **Manuscript:** a centred 44rem column, the public article column's width, padded 36px on the left below 640px and 40px either side from 640px so the gutter marks have room. The title is set as the Manuscript title and the subtitle in 22px Fraunces and Faded Ink, both with Pencil Grey placeholders ("Title", "Subtitle (optional)"), then an Eyebrow mono line with the content type and reading time. The body is TipTap in the published article's own `.prose-editorial` typography, under a formatting toolbar that sticks beneath the bar from 640px (32px controls in groups, drawn with Lucide glyphs, and a pressed control filled in Press Ink); a selection bubble repeats its character controls. An empty paragraph under a section heading shows that section's prompt in Pencil Grey ("Explain the ideas a reader needs before the build."), and an empty manuscript says "Start writing…". A hairline and an Eyebrow mono metrics line (words, minutes, headings, images, code, characters) close the page. The title and subtitle size to their text with CSS (`field-sizing: content`) wherever it is supported, so nothing below them moves as the editor starts; elsewhere a script fits them to their text.
- **Margin:** from 1280px, a 24rem column on the page's paper beside the manuscript, sticky under the bar with its own scroll and a hairline left edge. Publishing sits on top (the status chip, the Goes live time with its gold dot and the first-published date, the permalink field with a mono `/writing/` prefix, redirects, and the scheduling and workflow actions), then tabs for Proofs, Details, SEO, References and History. History's comparison strikes removed text through in red and sets added text in ink; gold never marks a diff. Below 1280px the margin is a dialog sheet up to 28rem wide from the right over a 50% black scrim, opened by the bar's Margin button, which carries the proof marks.
- **Image tools:** a hovered or selected image shows a small night island of Eyebrow mono controls (25%, 50%, 75%, Full, and Alt text, which reads "Add alt text" in red when the alt is missing), a 2px red selection edge and a red resize handle.

**The One Red Rule.** A Studio screen has at most one Button Red. The shell's New article is red only on the Desk, Articles, Calendar and Activity, which have no red action of their own; elsewhere it is secondary, and on New article it hides. A create form is red while the save on each existing row is secondary. In the editor the bar's primary action is the red one, except while a conflict notice offers Keep mine, which takes the red. A modal dialog is its own screen, so its confirm is red.

**The Proof Mark Rule.** Red blocks and gold advises, and a mark looks the same wherever it appears: a Proof Red ring for anything that blocks approval, scheduling or publishing, and a Gold Foil coin edged in Pitch Black for advice, each with its meaning also in text. The gold coin always keeps its Pitch Black edge, because the edge is what shows on paper.

**The Wayfinding Rule.** In the Studio, navigation is words and actions are labels. A link that takes the owner somewhere is set in Geist with a Feather icon; anything drawn as a button speaks in Label type, including the few links that start a task or change the view (New article, an empty state's way out, the calendar's Today, pagination).

## Do's and Don'ts

### Do:
- **Do** take every colour from the tokens (`bg-bg`, `bg-surface`, `text-ink`, `text-ink-secondary`, `text-ink-muted`, `border-border`, `bg-accent`). The same class resolves to the night value in dark theme.
- **Do** use opacity modifiers on theme colours for tints (`border-accent/40` on the Internship badge; `border-accent/50` and `bg-accent/10` on the Studio's danger buttons). Each token mixes its variable with transparent (`color-mix`), so tints follow the theme.
- **Do** keep red (#dc143c / #ff1e27) for actions, the current location, focus and small marks. Treat gold foil (#ffd700) as an editorial highlight, not an action.
- **Do** set Fraunces at 400 and build hierarchy from the fluid display, h1, h2, title and h3 sizes.
- **Do** keep reading text within 34em (`max-w-measure`), or 35rem in articles (`max-w-prose`), and no lighter than Pencil Grey (#6f6a5e / #8d887c).
- **Do** separate collections with 1px Hairline Rules and close every ledger with a final rule.
- **Do** use the house ease, cubic-bezier(0.22, 1, 0.36, 1), for every transition: 150–350ms for state changes and 600–800ms for entrances. The hero statement is the longest at 800ms. Keep the global reduced-motion rules in `app/globals.css` intact.
- **Do** reveal below-the-fold content with `Reveal` and first-screen content with `.rise-in`, which plays on load. Both hide content only once `.js` is set, so the page reads without scripts. A page that lands under its skeleton skips both: the skeleton's dissolve is its entrance.
- **Do** give a new page its skeleton in `components/loading`: the page in blind, with its real container, rules and frames, chrome as itself, and content as `Bone` bars inside the real text styles. A link to a page with a header carries it (`pageHeaderData`).
- **Do** build home sections on `Section` (`chapter` or `continue`) and align their columns to the column-4 and column-8 lines.
- **Do** give every control a hit area of at least 44×44px at touch widths: use `.tap-target` (with a positioning context) for small marks, `min-h-11` for buttons, or 44px rows for list links.
- **Do** guard every CMS-optional field before rendering it: an empty image, link or headline must fall back or disappear, never reach `next/image` or an empty `href`.
- **Do** keep content and core actions in the HTML so they work before or without scripts; let scripts enhance them.
- **Do** draw icons from Feather (`react-icons/fi`) at 16–20px in the current text colour. The one exception is the Studio manuscript's formatting toolbar and the selection bubble that shares its controls: they draw from Lucide (`react-icons/lu`), Feather's maintained fork on the same 24px grid and 2px stroke, because Feather has no heading-level, ordered-list, quote or strikethrough glyphs. Everything else stays Feather.
- **Do** give every focusable element the 2px Proof Red focus ring with a 3px offset.
- **Do** build Studio screens from the kit in `components/studio/ui.tsx` and the proof-mark classes in `app/globals.css` instead of restating their classes on a page.

### Don't:
- **Don't** add more brand hues, flashing effects or colour gradients. Keep gold foil out of navigation and primary buttons. The Studio has exactly two exceptions: a proof-mark count, shown as the Gold Foil coin on the margin's Proofs tab (and the Margin button that opens it below 1280px) once only advice remains, because a proof mark looks the same wherever it appears; and the pending-work dot before Scheduled on the Desk's status line. Gold goes nowhere else in navigation.
- **Don't** add shadows to cards, buttons or frames. The subtle shadow is reserved for floating previews.
- **Don't** add a font-size token to `tailwind.config.ts` without also adding it to the `font-size` group in `cn()` (`lib/utils.ts`). Otherwise tailwind-merge reads `text-<token>` as a colour and drops it when it meets a text-colour class.
- **Don't** put a label, kicker or number above a heading. Metadata follows the title in a meta row.
- **Don't** set a measure in `ch`. Geist's `1ch` is about 0.66em, so a 68ch measure runs 90–100 characters; use em.
- **Don't** give sections bottom padding on top of the next section's top space, and don't add a third spacing step between parts of the home page.
- **Don't** put first-screen content behind a scroll observer. On short laptop screens, it never crosses the trigger line.
- **Don't** disable a button while its own action runs: focus drops to the page. Use `aria-disabled` with an in-flight lock, and announce progress in the status line.
- **Don't** add a `loading.tsx`. Above a page that can 404 or redirect it costs the real status code, and beside a list filtered through the URL it flashes on every change. Use the client skeletons in `components/loading`.
- **Don't** remove the focus ring with `outline-none` unless an equally visible replacement takes its place.
