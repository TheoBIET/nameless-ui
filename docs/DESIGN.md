---
name: Nothing UI site
description: A primer-grey stage where the same components change their whole look from one CSS file.
theme: packages/ui/src/themes/site.ts
colors:
  primer: '#e9ebea'
  primer-dark: '#1b1d1f'
  sheet: '#f7f8f7'
  sheet-dark: '#25282b'
  primer-subtle: '#dfe1e1'
  primer-subtle-dark: '#222426'
  graphite: '#15181b'
  graphite-dark: '#e6e8e7'
  graphite-muted: '#44474a'
  graphite-muted-dark: '#abadad'
  graphite-subtle: '#585b5d'
  graphite-subtle-dark: '#969898'
  hairline: '#c7cac9'
  hairline-dark: '#333537'
  hairline-strong: '#abaeae'
  hairline-strong-dark: '#494b4d'
  control-edge: '#7a7d7e'
  control-edge-dark: '#747677'
  cyanotype: '#0e5a85'
  cyanotype-hover: '#326c93'
  cyanotype-soft: '#cfd9de'
  cyanotype-text: '#154d70'
  on-cyanotype: '#f3f8fb'
  non-photo-blue: '#8ccfe8'
  non-photo-blue-hover: '#7bb8d0'
  non-photo-blue-soft: '#272f33'
  non-photo-blue-text: '#9dd4e8'
  on-non-photo-blue: '#0b2532'
  success: '#2d6a3e'
  success-dark: '#8dcf9c'
  warning: '#87570a'
  warning-dark: '#e6be6a'
  danger: '#b02a22'
  danger-dark: '#f09a8f'
  info: '#3d5a80'
  info-dark: '#a9c1e3'
typography:
  display:
    fontFamily: '"Recursive Variable", ui-sans-serif, system-ui, sans-serif'
    fontSize: 'clamp(2.75rem, 1.6rem + 4.4vw, 5rem)'
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: '-0.035em'
  headline:
    fontFamily: '"Recursive Variable", ui-sans-serif, system-ui, sans-serif'
    fontSize: '2.441rem'
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: '-0.025em'
  title:
    fontFamily: '"Recursive Variable", ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.953rem'
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: '-0.025em'
  body:
    fontFamily: '"Recursive Variable", ui-sans-serif, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.6
  prose:
    fontFamily: '"Recursive Variable", ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.0625rem'
    fontWeight: 400
    lineHeight: 1.7
  label:
    fontFamily: '"Recursive Variable", ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 500
    lineHeight: 1.35
  code:
    fontFamily: '"Recursive Variable", ui-monospace, "SF Mono", Menlo, monospace'
    fontSize: '0.875rem'
    fontWeight: 400
    lineHeight: 1.6
    fontVariation: '"MONO" 1'
rounded:
  sm: '3px'
  md: '6px'
  lg: '9px'
  xl: '12px'
  full: '9999px'
spacing:
  unit: '4px'
  gutter: '24px'
  gutter-mobile: '16px'
  section: '128px'
  section-mobile: '80px'
  header: '56px'
  container: '1280px'
  measure: '68ch'
components:
  button-primary:
    backgroundColor: '{colors.cyanotype}'
    textColor: '{colors.on-cyanotype}'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    height: '40px'
    padding: '0 14px'
  button-primary-hover:
    backgroundColor: '{colors.cyanotype-hover}'
  button-secondary:
    backgroundColor: '{colors.sheet}'
    textColor: '{colors.graphite}'
    typography: '{typography.label}'
    rounded: '{rounded.md}'
    height: '40px'
    padding: '0 14px'
  nav-link:
    textColor: '{colors.graphite-muted}'
    typography: '{typography.label}'
    height: '32px'
    padding: '0 8px'
  nav-link-current:
    textColor: '{colors.graphite}'
  input:
    backgroundColor: '{colors.sheet}'
    textColor: '{colors.graphite}'
    rounded: '{rounded.md}'
    height: '40px'
    padding: '0 12px'
  code-block:
    backgroundColor: '{colors.sheet}'
    textColor: '{colors.graphite}'
    typography: '{typography.code}'
    rounded: '{rounded.lg}'
    padding: '16px 20px'
  theme-plate:
    rounded: '{rounded.lg}'
    padding: '24px'
  seam-grip:
    backgroundColor: '{colors.graphite}'
    textColor: '{colors.primer}'
    rounded: '{rounded.full}'
    size: '28px'
---

# Design System: Nothing UI site

The art direction of the official site (`apps/site`, Next.js static export, built with the library itself). The site
theme lives in [`packages/ui/src/themes/site.ts`](../packages/ui/src/themes/site.ts); the
front-matter above mirrors its resolved values (light first, `-dark` keys for dark mode). When the two disagree, the
theme file wins and this document is fixed.

## Overview

**Creative North Star: "The Primer Coat"**

Primer is the grey coat painters put down before the real colour. It is not meant to be looked at; it exists so the
paint on top reads true. That is the whole position of this site, and of the library: Nothing UI is the primer, the
visitor's theme is the paint. The site therefore stays grey, exact and quiet, and lets the themes it shows carry the
colour, the personality and the surprise.

### Positioning

- **What it is.** An open-source React 19 design system: headless primitives, styled components, icons, and themes
  that are nothing more than one file of CSS custom properties.
- **Who it is for.** Front-end and design engineers who must ship a product with its own identity and do not want to
  fork a component library to get it; and the coding agents that work for them.
- **The one belief the site must leave.** "I can make this look like my product by editing one CSS file, and nothing
  underneath will break." Every page proves it with live components, never with a claim.
- **What it is not.** Not a template marketplace, not a SaaS, not a "beautiful default look". The site never sells the
  Neutral theme as the product.

### Mood

Exact, unhurried, workshop-quiet. A calibrated grey card on a well-lit bench; a specimen book of type; a printer's
proof with the designer's blue pencil marks still on it. Confident enough to show the code before the adjectives.

### Key characteristics

- Primer grey (`#e9ebea`) and graphite primer (`#1b1d1f`), never white and never void-black.
- One accent, non-photo blue: the pencil colour designers use because it does not reproduce. It marks action, focus,
  the current place and construction lines. Nothing else.
- One variable family, Recursive, for text, display and code (its `MONO` axis), loaded from Fontsource.
- Live components everywhere. The signature device is **the Seam**: one interface, two themes, split by a line you can
  drag.
- Depth by tone, not by shadow. Shadows only on things that float.

## Colors

The site's colour strategy is the **Stage Rule**: _the site never out-colours the themes it shows._ Chrome is grey;
specimens of other themes are where colour lives on the page.

### Light mode

| Role                | Hex       | Token                          | Use                                                     |
| ------------------- | --------- | ------------------------------ | ------------------------------------------------------- |
| Primer              | `#e9ebea` | `--nt-background`              | Page canvas, header, docs sidebar.                      |
| Sheet               | `#f7f8f7` | `--nt-surface-raised`          | Reading column, code blocks, popovers, inputs at rest.  |
| Primer subtle       | `#dfe1e1` | `--nt-surface-subtle`          | Table stripes, the inactive half of a segmented track.  |
| Graphite            | `#15181b` | `--nt-foreground`, `--nt-text` | Text, the Seam line, the solid neutral button.          |
| Graphite muted      | `#44474a` | `--nt-text-muted`              | Descriptions, nav links at rest, captions.              |
| Graphite subtle     | `#585b5d` | `--nt-text-subtle`             | Placeholders, metadata, line numbers.                   |
| Hairline            | `#c7cac9` | `--nt-border`                  | Separators, sheet edges.                                |
| Hairline strong     | `#abaeae` | `--nt-border-strong`           | Table header rule, plate frames.                        |
| Control edge        | `#7a7d7e` | `--nt-border-control`          | Inputs, checkboxes (3.47:1 on primer).                  |
| Cyanotype (primary) | `#0e5a85` | `--nt-primary`                 | Primary button, links, focus ring, current nav mark.    |
| On cyanotype        | `#f3f8fb` | `--nt-primary-foreground`      | Text on the primary button (6.96:1).                    |
| Cyanotype soft      | `#cfd9de` | `--nt-primary-soft`            | Text selection, the current row in the components list. |

### Dark mode

Dark mode is composed, not inverted. The canvas stays a _primer_: a graphite grey light enough to keep the showcased
themes' own dark backgrounds visible as separate objects.

| Role                     | Hex       | Token                     |
| ------------------------ | --------- | ------------------------- |
| Graphite primer          | `#1b1d1f` | `--nt-background`         |
| Sheet                    | `#25282b` | `--nt-surface-raised`     |
| Text                     | `#e6e8e7` | `--nt-foreground`         |
| Text muted               | `#abadad` | `--nt-text-muted`         |
| Text subtle              | `#969898` | `--nt-text-subtle`        |
| Hairline                 | `#333537` | `--nt-border`             |
| Control edge             | `#747677` | `--nt-border-control`     |
| Non-photo blue (primary) | `#8ccfe8` | `--nt-primary`            |
| On non-photo blue        | `#0b2532` | `--nt-primary-foreground` |

In dark mode the accent is the literal pale non-photo blue, with dark ink on it (9.21:1). In light mode the same idea
is pushed to a deep cyanotype so it holds 4.5:1 as text.

### Status

Success `#2d6a3e` / `#8dcf9c`, warning `#87570a` / `#e6be6a`, danger `#b02a22` / `#f09a8f`, info (steel, kept away from
the primary's hue) `#3d5a80` / `#a9c1e3`. Status colour always comes with a word or an icon, never alone.

### Named rules

- **The Stage Rule.** Chrome is grey. If a screen of the site is more colourful than the theme specimens on it, remove
  colour from the chrome.
- **The Blue Pencil Rule.** The accent marks only: the one primary action per view, links in prose, the focus ring,
  the current location (nav, TOC, list row), text selection, and the bluelines (construction annotations, see
  Signature devices). It never fills a section, a hero or a background.
- **The Token-Only Rule.** Site CSS uses `--nt-*` tokens, never a raw hex. If the site needs a colour the tokens do not
  have, the theme changes, not the page.
- **Browser surfaces are themed.** `::selection` uses `--nt-primary-soft` with `--nt-text`; `caret-color` and
  `accent-color` use `--nt-primary`; scrollbars use `scrollbar-color: var(--nt-border-strong) transparent`.

## Typography

**Family:** [Recursive](https://www.recursive.design) (Arrow Type, SIL Open Font License 1.1), one variable file for
every role. Fallbacks: the platform sans (`ui-sans-serif, system-ui…`) and mono (`ui-monospace, SF Mono…`).

**Why Recursive.** It is a single typeface that changes character through its axes: `wght` 300 to 1000, `slnt`,
`CASL` (linear to casual), `CRSV` and `MONO` (proportional to monospace). One family that becomes something else when
a variable changes is the product's promise set in type. It also removes the usual sans-plus-mono pairing problem: code
and prose share metrics and colour.

**Loading.** Self-hosted through Fontsource, never a font CDN:

```sh
pnpm --filter site add @fontsource-variable/recursive
```

```ts
// apps/site/app/layout.tsx
import '@fontsource-variable/recursive/full.css'; // all axes: wght, slnt, CASL, CRSV, MONO
```

The family name is `"Recursive Variable"`, which the site theme already puts first in `--nt-font-family`,
`--nt-font-family-display` and `--nt-font-family-mono`. Fontsource ships `font-display: swap`; preload the Latin
`woff2` of the full file in the document head. If the `full.css` entry is not available in the installed version, use
the entry that includes the `MONO` axis; `wght` alone is not enough, code would render proportional. The theme sets
`font-variation-settings: 'MONO' 1` on `code`, `kbd`, `pre` and `samp`; system fallbacks ignore it.

### Axis rules

- `CASL` stays at 0 (linear) everywhere. The casual end is not the site's voice.
- `MONO` is 1 for code, keys and token names in prose (`<code>`), 0 for everything else. Never use mono as a "technical"
  costume for labels, dates or counts.
- Italic is `font-style: italic` (Recursive switches `slnt` and `CRSV` itself). Used for titles of works and genuine
  emphasis only.

### Hierarchy

The scale is the theme's own: `--nt-font-size: 1rem`, `--nt-font-scale: 1.25`.

| Role     | Size                                   | Weight | Line height | Tracking | Use                                    |
| -------- | -------------------------------------- | ------ | ----------- | -------- | -------------------------------------- |
| Display  | `clamp(2.75rem, 1.6rem + 4.4vw, 5rem)` | 800    | 1.02        | -0.035em | The home hero headline only.           |
| Headline | `--nt-text-3xl` (≈ 2.44rem)            | 700    | 1.1         | -0.025em | Page titles (`h1` on inner pages).     |
| Title    | `--nt-text-2xl` (≈ 1.95rem)            | 700    | 1.1         | -0.025em | Section headings (`h2`).               |
| Subtitle | `--nt-text-lg` (1.25rem)               | 620    | 1.35        | -0.01em  | `h3`, plate names, lead paragraphs.    |
| Prose    | 1.0625rem                              | 400    | 1.7         | 0        | Docs and long text, 68ch measure max.  |
| Body     | `--nt-text-md` (1rem)                  | 400    | 1.6         | 0        | Everything else.                       |
| Label    | 0.875rem                               | 500    | 1.35        | 0        | Buttons, nav, table headers, captions. |
| Code     | 0.875rem, `MONO` 1                     | 400    | 1.6         | 0        | Code blocks and inline code.           |

Headings use `text-wrap: balance`; prose uses `text-wrap: pretty`. Numbers in tables, counters and token values use
`font-variant-numeric: tabular-nums`. Sentence case everywhere. No all-caps labels, no letter-spaced eyebrows.

### The wordmark

The name is Nothing: the brand is the word **nothing** in lowercase, Recursive at weight 780, tracking
-0.04em, in `--nt-text`. No logo glyph, no gradient, no dot accent. It is provisional by design and must be replaceable
by changing one component.

## Layout

### Grid

- 12 columns, 24px gutters (16px under 640px), content max width 1280px, outer margin `clamp(1rem, 4vw, 3rem)`.
- Breakpoints: 640px (mobile to tablet), 960px (two-column layouts start), 1200px (docs table of contents appears),
  1440px (nothing new; whitespace grows).
- Vertical rhythm is the token spacing scale (`--nt-space-*`, 4px unit). Sections are separated by 128px (80px on
  mobile). More space above a heading than below it, always.
- Left-aligned. The only centred text on the site is the 404 page.

### Shells

- **Marketing shell** (Home, Themes): header, full-width sections on primer, footer.
- **Docs shell** (Docs, Components, Icons, Theme Builder): header, a 248px sidebar on primer, the content on a sheet
  (`--nt-surface-raised`) that runs to the right edge with a hairline on its left and a 9px top-left radius, and a
  208px table of contents inside the sheet from 1200px. The sheet is the reading surface; it is a layer, not a card.
- **Header:** 56px, sticky, primer background, hairline bottom border once scrolled. Wordmark left; Docs, Components,
  Themes, Icons, Theme builder; right: search (`⌘K` / `Ctrl K`), GitHub, mode switch (system, light, dark).

## Elevation & Depth

Three tonal levels and nothing else at rest: primer (canvas), sheet (reading surface, code), raised layer (popover,
dialog). Shadows (`--nt-shadow-strength: 0.08`, soft and offset) appear only on what floats: popovers, menus, dialogs,
toasts, the Seam's grip. No glow, no blur, no `backdrop-filter`.

## Shapes

- Controls 6px (`--nt-radius`), surfaces and plates 9px, dialogs 12px, pills only for the Seam grip and switches.
- Borders are 1px hairlines. No coloured left or right borders on callouts, rows or cards.
- Focus: 2px `--nt-primary` outline, 2px offset, on everything focusable, through `:focus-visible` only.

## Components

The site uses the library's own components in the `site` theme. Where a component does not exist yet, the site builds
the smallest local version and replaces it when the library ships one; it never pulls another UI kit.

- **Buttons.** One primary per view. Secondary is the sheet with a control-edge border. Ghost for icon actions.
  Labels are verbs: "Copy CSS", "Open in builder", "Read the quick start". No arrows appended to labels.
- **Links in prose.** Primary colour, underlined (`text-underline-offset: 0.2em`, 1px, 2px on hover).
- **Code blocks.** Sheet background, hairline border, 9px radius, copy button top right (ghost icon button, `Copy` /
  `Copied` tooltip). File name, when relevant, as a plain caption above the block. No fake window chrome (no traffic
  lights). Syntax colours come from semantic tokens so a code block inside a themed plate re-themes with it:
  comments `--nt-text-subtle`, strings `--nt-success-text`, custom properties `--nt-primary-text`, keywords
  `--nt-text` at weight 620, punctuation `--nt-text-muted`.
- **Callouts.** Note, Tip, Warning, Danger: `--nt-<tone>-soft` background, tone icon (regular style) and a bold lead
  word in `--nt-<tone>-text`. No side bar.
- **Tables.** Props, tokens, keyboard maps: hairline rows, header in label style on primer subtle, token names in
  code, values in tabular numerals, a live swatch next to colour values.
- **Theme plate.** A framed region carrying `data-nt-theme="<name>"` and its own `data-nt-mode`. Plate frame:
  9px radius, 1px `--nt-border-strong` of the site scope (the frame belongs to the site, the inside to the theme).
  Below it, outside the theme scope: the theme's name, its one-line description and the size of its CSS file.
- **Status badges.** `Released 0.3.0`, `Planned`, `In progress`: soft tone badges, words always present.

## Signature devices

Spend the boldness here, and only here.

### 1. The Seam (home hero, Themes compare)

One realistic interface fragment, the **specimen**, rendered twice with the library's real components, stacked
exactly on top of each other. Each copy has its own `data-nt-theme`; the top copy is clipped with
`clip-path: inset(0 0 0 var(--seam))`. A 2px graphite line with a 28px pill grip marks the split. Dragging it moves
`--seam`: the visitor literally wipes one theme off the same DOM to reveal another.

- The specimen is a "Release settings" panel: Tabs (General, Access, Danger zone), a text Input with a label and hint,
  a Select, two Switch rows, a Checkbox, a Badge, a primary and a secondary Button, a Tooltip trigger. Real product
  copy, no lorem ipsum. It grows with the library: a component appears in it once released.
- Above each half, a small theme picker (Select) chooses the theme for that side. Defaults: Neutral on the left, Neo
  Brutalist on the right.
- **Accessibility.** Both copies are `inert`; the bottom copy carries the accessible description ("The same settings
  panel rendered in Neutral and in Neo Brutalist"), the top copy is also `aria-hidden`. The grip is a
  `role="slider"` (`aria-label="Theme split"`, `aria-valuetext="Neutral 60 percent, Neo Brutalist 40 percent"`),
  arrow keys move it 5%, Shift plus arrow 20%, Home and End go to the edges. Interactive specimens live on the Themes
  page and in Storybook.
- **Motion.** On first load only, the seam sweeps once from 100% to 50% (900ms, `--nt-ease-out`). That is the site's one
  orchestrated moment. Under `prefers-reduced-motion` it starts at 50% and never moves on its own.

### 2. The Diff (under the Seam)

A code block showing exactly the CSS that differs between the two sides, regenerated whenever a picker changes:
custom properties only, removed lines in `--nt-danger-text`, added lines in `--nt-success-text`, both with `-` / `+`
markers so colour is not the only cue. Its caption is a real, computed sentence: "{n} custom properties are the whole
difference." The number comes from the two theme files, never from the copy.

### 3. Bluelines (component pages, Theme Builder)

An "Annotate" switch draws construction lines over a component preview in the site's primary blue, the way a designer
marks a proof: padding brackets, the height, the radius, and the token name that controls each
(`--nt-button-height`, `--nt-radius-control`). The overlay is a sibling layer in the site scope, so it stays the site's
blue whatever theme the preview wears. Off by default; the state persists per session.

### 4. One file, counted

Every theme carries its file size and line count, computed at build: "editorial.css, 3.0 KB, 55 lines" (today's real figures). It is the
quietest proof of the promise, repeated wherever a theme is named.

## Motion

- Durations come from tokens (`--nt-duration-fast` 108ms, `--nt-duration-normal` 180ms, `--nt-duration-slow` 288ms).
  The site never hard-codes a duration.
- Theme and mode switches use the View Transitions API (`document.startViewTransition`) as a 240ms cross-fade, never a
  colour transition on every element. Without support, or under reduced motion, the switch is instant.
- Motion answers the visitor: menus, dialogs, tooltips, tab indicators, copy confirmation. No scroll-triggered entrance
  animations, no parallax, no cursor followers, no looping decoration.
- `prefers-reduced-motion: reduce` sets `--nt-motion-reduce` to 0 (the tokens already do it): movement, scale and blur
  stop, fades stay at the fast duration. Anything the site animates outside tokens (the Seam sweep, view transitions)
  checks the media query itself.

### Component motion

The rules for every component of the library (ADR-023; sources in
[research/anti-slop-references.md](research/anti-slop-references.md) §6). `styles.test.ts` enforces 2 and 3.

1. **Motion explains cause and effect.** If removing an animation loses no information, remove it.
2. **Name what moves.** Prefer `transform`, `opacity` and `filter`, each listed in `transition-property`. Never
   `transition: all`.
3. **Durations and curves come from tokens.** No literal `ms`, `s` or `cubic-bezier()` in component CSS.
4. **Exits are faster and smaller than entrances.**

   |          | Enter                            | Exit                          |
   | -------- | -------------------------------- | ----------------------------- |
   | Duration | `--nt-duration-enter` (normal)   | `--nt-duration-exit` (fast)   |
   | Curve    | `--nt-ease-out`                  | `--nt-ease-in`                |
   | Scale    | from `--nt-enter-scale` (0.97)   | to `--nt-exit-scale` (0.99)   |
   | Distance | from `--nt-enter-distance` (8px) | to `--nt-exit-distance` (4px) |

5. **Presses depend on size.** 0.97 by default, 0.985 at full width, 0.96 for icon buttons. A trigger that opens a layer
   (`aria-haspopup`, `aria-expanded`) does not scale: it answers with colour. A pressed control keeps its resting hit
   area.
6. **No overshoot on anything that reports state**: checkbox, switch, progress, validation. `--nt-ease-overshoot` is for
   playful feedback, and equals `--nt-ease-out` until a theme opts in.
7. **Content swaps cross-fade** with `--nt-swap-blur` (2px, 4px at most). Never blur a large surface.
8. **Stagger is short**: `--nt-stagger` (40ms) per item, 400ms in total, none past ten items.
9. **Reduced motion keeps the meaning.** Read the resolved tokens above, never the theme-level `--nt-motion-distance`,
   `--nt-motion-scale-*`, `--nt-motion-blur`, `--nt-motion-stagger` or `--nt-press-scale`: those ignore the preference.
   Use `--nt-duration-enter` and `--nt-duration-exit` only for what fades; `--nt-duration-fast` to `-slower` are 0.
10. **Nothing depends on motion alone.** Every animated change also changes text, an icon, a colour or `data-state`.

## Iconography

- Icons are the library's own: 1,512 icons drawn from Phosphor, each in six styles (`thin`, `light`, `regular`,
  `bold`, `fill`, `duotone`). The site imports them from the package like any consumer.
- Chrome uses `regular` at 16px (inline with labels) and 20px (icon buttons), set once with `<IconProvider
  variant="regular">` at the root. `bold` only inside the Seam grip. `fill` only for the current state of a toggle.
  `duotone`, `thin` and `light` appear in the Icons catalog and in theme specimens, never in chrome.
- Icons take `currentColor`. An icon alone always has a `title` or an accessible label on its button.
- No emoji, no Unicode glyphs (arrows, checkmarks, stars) as icons, anywhere, including the README.
- Brand marks (GitHub, npm) come from the icon set's brand category, in `--nt-text`.

## Imagery and screenshots

- **No photography, no illustration, no generated art.** The only pictures of the product are the product, rendered
  live.
- On the site, component previews are always live React, never screenshots. A screenshot of a component on the site is
  a bug.
- **Captures** exist only where live rendering is impossible: the README, social cards, release notes. They are taken
  from the real site by a script (Playwright), in light mode at 2x, and committed to `docs/media/`:
  - `docs/media/hero.webp`: the home Seam, 1600×900 logical, an animated WebP of the seam crossing Neutral, Neo
    Brutalist and Editorial, under 2 MB.
  - Social cards: 1200×630, primer background, the wordmark, the page title in the title role, and a strip of the
    specimen in three themes.
- Alt text describes what changes ("The same settings panel, half in Neutral, half in Neo Brutalist"), not "screenshot".

## Voice and tone

The site talks like a careful engineer explaining their own tool: plain, exact, a little dry, never selling.

- Say what it does, then show it. A code sample beats an adjective.
- Sentence case. No exclamation marks. Second person when giving instructions, otherwise neutral.
- Numbers are real and generated (component count, icon count, CSS line counts, bundle sizes), never rounded up for
  effect.
- Honest about status: "0.x, APIs may change", "Planned", "Not yet". A planned feature is labelled as planned
  everywhere it is mentioned.
- British spelling, as in the codebase (colour, behaviour).
- An action keeps its name through the flow: the button "Copy CSS" produces the tooltip "Copied".

### Hero copy

> **Restyle everything from one CSS file.**
>
> Nothing is a React 19 design system: accessible primitives, styled components and 1,512 icons whose whole look
> lives in CSS custom properties. Change a dozen values in `:root` and every button, dialog and menu follows. No build
> step, no theme provider.
>
> [Read the quick start] [Open the theme builder] `pnpm add @getnothing/ui`

Alternatives worth testing: "The components stay. The CSS decides." and "Your identity, not ours."

### Other samples

- Section heading on Home, before the Diff: "This is the whole difference."
- Themes intro: "Each theme is one CSS file. Put it on any element with `data-nt-theme`."
- Theme Builder, contrast failure: "Muted text on the page is 3.9:1. Body text needs 4.5:1: darken `--nt-foreground`
  or raise the mix."
- Icons, no result: "No icon matches "flux". Try a shorter word or browse by category."
- 404: "This page does not exist. It may have moved when the docs were reorganised." with a search field.
- Copy feedback: "Copied". Error copying: "Could not copy. Select the text and copy it manually."

## Pages

Wireframes are structure, not pixels. `[ ]` is a control, `{ }` is live library content.

### Home

```text
┌ header ──────────────────────────────────────────────────────────────────────┐
│ nothing   Docs  Components  Themes  Icons  Theme builder       ⌘K  GH  Mode │
├──────────────────────────────────────────────────────────────────────────────┤
│ Restyle everything            │ [Neutral ▾]                 [Neo Brutalist ▾] │
│ from one CSS file.            │ ┌─────────────────────┃─────────────────────┐ │
│                               │ │ { specimen, theme A ┃ specimen, theme B }  │ │
│ Lead paragraph, 2 to 3 lines. │ │                     ●                     │ │
│ [Read the quick start]        │ │                     ┃                     │ │
│ [Open the theme builder]      │ └─────────────────────┃─────────────────────┘ │
│ $ pnpm add @getnothing/… [copy]│   cols 6–12: the Seam                         │
├──────────────────────────────────────────────────────────────────────────────┤
│ This is the whole difference.                                                │
│ { code: the CSS diff between the two sides }   "{n} custom properties…"      │
├──────────────────────────────────────────────────────────────────────────────┤
│ Why it is built this way      (three rows: heading cols 1–4, text+code 5–12) │
│  Primitive first   headless behaviour, styles you can drop                    │
│  AI first          metadata, llms.txt, registry, MCP (planned items badged)   │
│  Your identity     tokens, three tiers, one file                              │
├──────────────────────────────────────────────────────────────────────────────┤
│ Themes   { plate } { plate } { plate } { plate }   horizontal, scrollable     │
├──────────────────────────────────────────────────────────────────────────────┤
│ 1,512 icons, six styles   [Thin|Light|Regular|Bold|Fill|Duotone]             │
│ { 6 × 12 icon grid switching style live }                                    │
├──────────────────────────────────────────────────────────────────────────────┤
│ footer: Docs, GitHub, Storybook, Roadmap, MIT, Built by AI agents, version   │
└──────────────────────────────────────────────────────────────────────────────┘
```

- On mobile the Seam stacks under the copy, full width, with the specimen scaled to fit (container queries on the
  specimen, never a transform scale of text).
- The "Why" rows are text and code, not three identical feature cards.

### Components index

```text
┌ sidebar ─┬ sheet ─────────────────────────────────────────────────────────────┐
│ Docs nav │ Components                                  [Filter components   ] │
│          │ {n} released, {m} planned          [All | Released | Planned]      │
│          │ ┌ list ─────────────────────────────┬ preview (sticky) ─────────┐  │
│          │ │ Foundations                       │                            │ │
│          │ │  Button      Released 0.1.0  Slot │  { live Button in site     │ │
│          │ │  IconButton  Released 0.2.0  …    │    theme, default example }│ │
│          │ │ Forms                             │  Button                    │ │
│          │ │  Input       Planned        Field │  one-line description      │ │
│          │ └───────────────────────────────────┴────────────────────────────┘ │
└──────────┴────────────────────────────────────────────────────────────────────┘
```

- A grouped list (categories from `docs/COMPONENTS.md` and the registry), not a grid of thumbnail cards. Hover or
  focus on a row updates the sticky preview; Enter opens the page. Planned components are listed, greyed, not linked.

### Component page

```text
Button                                           Released 0.1.0   [Edit on GitHub]
One-line description from the meta file.
import { Button } from '@getnothing/ui';                          [copy]
┌ preview ───────────────────────────────────────────────────────────────────┐
│ [Theme: Site ▾] [Mode: System ▾] [Annotate ○]                    [Code]     │
│ { live example }                                     (bluelines overlay)    │
└────────────────────────────────────────────────────────────────────────────┘
Examples      Variants, Sizes, States… each a preview + code pair
Props         generated table: name, type, default, description
Accessibility keyboard map table, ARIA notes, what was tested
Tokens        component tokens with their default and current value, swatches
Anatomy       parts and data attributes (data-state, data-variant…)
Install as source   npx @getnothing/cli add button   (planned badge until the CLI ships)
```

- Everything below the title is generated from the component's `*.meta.ts`; the page adds layout, not content.
- The preview theme picker lists every registered theme; the choice persists across component pages.

### Themes

```text
Themes
Each theme is one CSS file. Put it on any element with data-nt-theme.
[Light | Dark]                                              [Compare two themes]
┌ plate: Neutral ─────────────┐  ┌ plate: Neo Brutalist ───────┐
│ { interactive specimen }    │  │ { interactive specimen }    │
└─────────────────────────────┘  └─────────────────────────────┘
Neutral                          Neo Brutalist
The default: sober…              Square corners, thick ink…
neutral.css, 1.7 KB, 39 lines    neo-brutalist.css, 3.2 KB, 64 lines
[Copy CSS] [Open in builder]     [Copy CSS] [Open in builder]
```

- Two plates per row from 960px, one below. Specimens here are interactive (not `inert`).
- The Light/Dark control flips every plate at once through their `data-nt-mode`.
- "Compare two themes" opens a full-width Seam with both pickers and the Diff.
- The `site` theme is listed last, honestly: "The theme of this website."

### Theme Builder

```text
┌ controls (sheet, 320px) ┬ preview (primer) ─────────────────┬ output ────────┐
│ Start from [Neutral ▾]  │ [Settings|Form|Dialog|Table]      │ theme.css      │
│ Colour                  │ [Light | Dark]                    │ { generated    │
│  Background  [#…] [#…]  │                                   │   :root block, │
│  Foreground  …          │ { live composition in the theme   │   changed      │
│  Primary     …          │   being built, data-nt-scope }    │   lines only } │
│ Type                    │                                   │ [Copy CSS]     │
│  Font family, size,     │                                   │ [Download]     │
│  scale, heading weight  │                                   │ Contrast       │
│ Space  density, unit    │                                   │ text 14.9 pass │
│ Shape  radius, border   │                                   │ muted 3.9 fail │
│ Motion duration, scale  │                                   │                │
│ Focus  width, offset    │                                   │ [Share link]   │
└─────────────────────────┴───────────────────────────────────┴────────────────┘
```

- Controls edit foundation tokens only; each control shows the token name in code beneath its label.
- Colour inputs come in pairs, light and dark, because every colour token is a `light-dark()` pair.
- The contrast panel runs the same pairs as `contrast.test.ts` in the browser; failures say which token to change.
  Pass and fail carry an icon and a word, not only colour.
- The state lives in the URL (compressed), so a theme is shareable as a link. Output can be exported as a `:root`
  block or as a `[data-nt-theme='my-theme']` file.
- Under 960px the three panes become tabs: Controls, Preview, CSS.

### Icons catalog

```text
Icons                                       1,512 icons, each in six styles
[Search icons…        ]  [Thin|Light|Regular|Bold|Fill|Duotone]  Size [16|20|24|32]
Categories: All, Arrows, Communication, Design, Development, Media, Brands…
┌──────────────────────────────────────────────────────┬ detail (sheet) ─────────┐
│ ▢ ▢ ▢ ▢ ▢ ▢ ▢ ▢ ▢ ▢   virtualised grid, 72px cells    │ gear                    │
│ ▢ ▢ ▢ ▢ ▢ ▢ ▢ ▢ ▢ ▢   names under icons at ≥ 24px     │ { six styles side by    │
│ ▢ ▢ ▢ ▢ ▢ ▢ ▢ ▢ ▢ ▢                                   │   side, 48px }          │
│                                                      │ import { GearIcon } …   │
│                                                      │ <Icon name="gear" />    │
│                                                      │ Tags: settings, cog…    │
│                                                      │ [Copy import] [Copy SVG]│
└──────────────────────────────────────────────────────┴─────────────────────────┘
```

- The grid is a single tab stop with arrow-key navigation (roving focus); Enter opens the detail panel, which is a side
  panel, not a modal. The style control changes every icon at once.
- Search matches name and tags, updates the count ("38 icons"), and keeps the query in the URL.

### Docs pages

```text
┌ sidebar 248 ─┬ sheet ───────────────────────────────────────┬ on this page 208 ┐
│ Getting      │ Theming                                       │ Foundation tokens│
│ started      │ Lead paragraph.                               │ Semantic tokens  │
│  Quick start │ ## Foundation tokens                          │ Scopes           │
│  Install     │ prose, 68ch max                               │ Modes            │
│ Theming      │ { live example } + code                       │                  │
│  Tokens      │ > Note callout                                │ [Copy page as    │
│  Modes       │                                               │  Markdown]       │
│ Tailwind     │ ← Install            Tokens reference →       │ [Edit on GitHub] │
│ AI           │ (previous / next, plain text links)           │                  │
└──────────────┴───────────────────────────────────────────────┴──────────────────┘
```

- Every docs page has "Copy page as Markdown" and links to `llms.txt`: agents are first-class readers.
- Previous and next links use the icon set's caret icons, not typed arrows. (The wireframe's arrows are notation.)
- Headings get anchor links on hover and focus; the TOC marks the current section with the primary colour.

## Do's and Don'ts

### Do

- **Do** show the product live: every claim on a page has a rendered component or real code next to it.
- **Do** keep the chrome grey and give colour to the themes on stage.
- **Do** compute every number on the page at build time.
- **Do** test every page in light, dark, forced colours, at 200% zoom, at 320px wide and with the keyboard only.
- **Do** use only `--nt-*` tokens in site CSS; the site is the first consumer of the library and must behave like one.
- **Do** load fonts from the installed Fontsource package, never from a font CDN.

### Don't: the generic landing page

These are the tropes of generated landing pages and template SaaS sites. None of them belongs on this site.

- **Don't** use purple, violet or indigo gradients, gradient text, mesh gradients or "aurora" backgrounds.
- **Don't** use glassmorphism, frosted panels, blurred colour blobs or glowing orbs (blur also froze WebKit in a
  sibling project's CI, see KNOWN_ISSUES).
- **Don't** use emoji as bullets, in headings, or anywhere in the UI. No sparkle icon to mean "AI", no robot mascot for
  "Built by AI".
- **Don't** write "Supercharge your workflow", "Unleash", "Elevate", "Seamless", "Blazing fast", "Next-gen",
  "Game-changer", "Beautifully crafted", "Get started for free" or "Built with love".
- **Don't** add a "Trusted by" logo wall, testimonials, star counters or invented metrics.
- **Don't** build the page from rows of identical icon-heading-text cards, a bento grid of features, or cards inside
  cards.
- **Don't** put a small all-caps eyebrow label above headings, number sections 01 / 02 / 03, join metadata with middle
  dots, or append an arrow to link and button text.
- **Don't** decorate code blocks with fake macOS window chrome, or present monospace as a style for labels and numbers.
- **Don't** animate sections in on scroll, add parallax, cursor spotlights, tilt-on-hover cards or looping background
  motion.
- **Don't** use stock photos, 3D renders, isometric illustrations or generated images.
- **Don't** default to dark mode because developers "like dark": follow the system, offer the switch.
- **Don't** use neon glows or hard offset shadows in the site chrome (hard shadows belong to the Neo Brutalist plate).
- **Don't** dress the site in one of its showcase themes, or in the warm cream, serif and terracotta look, or in
  near-black with a single acid accent.
- **Don't** show a screenshot where a live component can render, or lorem ipsum anywhere.

## Notes for the site builder

- Root element: `<html lang="en" data-nt-theme="site" data-nt-mode="system">`. A blocking inline script in `<head>`
  reads the stored mode (`light`, `dark`, `system`) and sets `data-nt-mode` before first paint.
- Stylesheets, in this order: `@getnothing/ui/styles.css`, then `themes/site.css` and every showcased theme's
  CSS. The site's own CSS is unlayered (or in a layer declared after `nothing.components`), so it wins without
  `!important`.
- A specimen in another theme is any element with `data-nt-theme="<name>"`, plus `data-nt-mode` when it must not
  follow the page.
- Static export runs under the `/ui` base path (GitHub Pages); Storybook is served at `/ui/storybook/`.
- Component pages, tables and counts are generated from the registry (`*.meta.ts`); do not hand-write props tables.
- The theme's `css` field sets the `MONO` axis on `code`, `kbd`, `pre` and `samp`; if the site renders code in other
  elements, add `font-variation-settings: 'MONO' 1` there.
