# Anti AI slop references and Nothing's visual direction

- **Task:** UIL-140, which follows the draft UIL-116 and complements UIL-67 (`docs/research/ui-kit-inspirations.md`, Radix,
  Ariakit, Untitled UI and others).
- **Sources:** the ten libraries Théo shared on 2026-12-11 as "10 UI libraries to kill AI slop".
- **Accessed:** 2026-12-11.
- **Method:**
  - Read the live site, the compiled CSS and JS, the GitHub repository and its `LICENSE`, the npm registry and the
    terms or licence page of each source.
  - Values below were measured in those files: grep counts of `cubic-bezier(…)`, `box-shadow`, `font-size` and so on.
  - No downloaded code was executed. Kobra's terms forbid feeding its source to an AI service, so it was observed
    only through its public site and compiled CSS.
- **Scope:** observable facts first, then what Nothing takes, where it goes, and the board tasks it creates.
  Statements of taste are marked as recommendations.
- **Screenshots:** none. Each source's MIT licence covers its code, not its site design, and transitions.dev states
  that its "site design and branding" are all rights reserved. Links stand in for images.

## 1. The five strongest recommendations

1. **Hairline rings, not blurred drop shadows.** Six of the ten draw edges as a 0.5px or 1px hairline of ink at 4 to 8%
   alpha, most of them as a `box-shadow: 0 0 0 1px` ring: affectUI, Bencho, transitions.dev, libraries.dev, BoardUI and
   beUI. Only floating layers get one real, soft shadow. Nothing's shadow
   tiers today are blurred drop shadows with no ring. Recommendation: add a ring tier derived from the text variable,
   and make `--nt-shadow-xs` a ring plus a contact shadow. See §5.1 and §5.2.
2. **Motion v2: asymmetric, small and enumerated.** The sources agree on the following:
   - Exits are faster and travel less than entrances: dropdown in from 0.97 over 250ms, out to 0.99 over 150ms.
   - The press scale (0.96 to 0.985) depends on the control's size.
   - Content swaps cross-fade with a 2 to 4px blur.
   - Only `transform`, `opacity` and `filter` animate, each property named.
   - Under reduced motion, movement is dropped and opacity is kept.

   Nothing has the right base (`--nt-ease-out` is the same curve as beUI's and Arc's enter curve) but plays its exits
   with the same transform as its entrances. It has no distance, scale, blur or stagger tokens and does not lint
   `transition: all`. See §6.

3. **Typographic discipline.** The sources do the following:
   - They use two weights, or three at most, and nothing above 600 (Kobra only 400 and 700, Arc only 400 and 500).
   - They set dense UI text at 13px.
   - They put `tabular-nums` on every number that changes.
   - Their tracking is −0.01em.

   Nothing never sets `font-variant-numeric`. Recommendation: put tabular numerals on numeric parts of every
   component, and let the density and text-base variables reach a 13px UI without a new theme. See §5.1.

4. **Ration the accent, and derive data colours from it.** Every source is achromatic, with one accent kept for action,
   focus, selection and the current location. Arc derives chart series 2 to 4 from the accent in OKLCH and checks every
   pair for colour-vision deficiency (ΔE ≥ 9). That fits direction D of UIL-110 and gives the future charts package a
   palette that follows every theme. See §7.
5. **Treat states as components.** The sources that look least generic all ship the following:
   - A skeleton that appears a beat late, with one sweep shared by every skeleton on the page.
   - An empty state, a copy button with in-place feedback, and inline or hold-to-confirm destructive actions.
   - An animated number.
   - Agent states (thinking, streaming, tool call, context meter).

   Nothing has none of them yet outside UIL-91. See §8.

## 2. Sources, licences and what Nothing may do with them

Nothing is a public component library. Every paid tier below forbids redistributing its source "as a component
library, UI kit, template or theme" (wording varies), so **no Pro code is ever ported**. Measured values (a duration, a
cubic-bezier, a radius) are facts and may be cited. Code from a free, MIT-licensed tier may be ported only with its
copyright notice (see §9).

| Source                                     | What it is                                                                                                                      | Stack                                                                                                              | Licence (read at source)                                                                                                                                                                                                                                                                                                                                                        | For Nothing                                                                               |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| [affectUI](https://www.affectui.com)       | 300 items (183 components, 59 screens, 16 blocks, 31 illustrations, 11 motion), AI and SaaS focus                               | React 19, one `.tsx` per item with CSS inside, no Tailwind, no animation library, shadcn registry, MCP             | Free 75 items: **MIT**, © 2026 Florian Höller ([LICENSE](https://github.com/flohoeller/affectui)). Pro ($249 / $699): proprietary, no redistribution in a UI kit or component library ([licence](https://www.affectui.com/license))                                                                                                                                             | Free: portable with notice. Pro: never                                                    |
| [HorizonX](https://horizonx.so)            | Subscription marketplace of effects, textures, shaders, 327 "tools", templates                                                  | SvelteKit site; exports HTML, Svelte, React or Figma; WebGL and three.js                                           | Library: proprietary ([terms](https://horizonx.so/terms) §4, §8), no redistribution, no AI training. Free "Drops": HorizonX Drops License 1.0, which forbids use in a "design-system package"; only Elastic Mesh is MIT                                                                                                                                                         | Inspiration only                                                                          |
| [libraries.dev](https://libraries.dev)     | Nine effect libraries (border beam, thinking orbs, gooey, voice, distortion waves…) and three on-device models. Not a directory | React 18+, zero dependencies, canvas 2D and WebGL2; some SwiftUI and React Native                                  | Libraries: **MIT**, © 2026 Jakub Antalik ([repo](https://github.com/Jakubantalik/Libraries.dev)). Models: Libraries.dev Model License 1.8, commercial use paid. Pro presets not redistributable                                                                                                                                                                                 | Effects are out of scope; the site's design system is a fact source                       |
| [Bencho](https://bencho.dev)               | 196 interactive blocks and micro-interactions, 182 Web Audio sounds, a credited gallery, an MCP                                 | React with plain CSS per block and custom-property tokens; some framer-motion; shadcn registry                     | Free 43 blocks: **MIT**, © 2026 Lorenzo Cabra, excluding the name, mark and photos ([repo](https://github.com/cabralorenzo/bencho)). Pro: Bencho Pro licence, no redistribution as a kit, no training ([licence](https://bencho.dev/licence)). Price on the site inconsistent (€79 / €99 / €129)                                                                                | Free: portable with notice. Pro: never                                                    |
| [BoardUI](https://www.boardui.com)         | Dashboard and agent design system: 105 components, 19 chart cards, Pro templates                                                | React 19, Tailwind v4, React Aria Components, TanStack Table, Recharts, motion 12; its own CLI and MCP, not shadcn | Free: **MIT**, © 2026 Mertcan Dundar Esmergul ([repo](https://github.com/BoardUI/boardui)). Pro: BoardUI License; an internal design system is allowed, a public one is not ([licence](https://www.boardui.com/license))                                                                                                                                                        | Free: portable with notice. Pro: never                                                    |
| [beUI](https://beui.dev)                   | 243 motion-first React components (plus 89 React Native), micro-interactions, AI agent UI, charts, sounds                       | React 19, Motion 12, Tailwind, shadcn registry, custom SVG charts, Web Audio                                       | Free: **MIT**, © 2026 Saurabh Chauhan ([repo](https://github.com/starc007/ui-components)). Pro ($249): no redistribution in a library, kit, template or theme ([terms](https://beui.dev/terms))                                                                                                                                                                                 | Free: portable with notice. Pro: never                                                    |
| [transitions.dev](https://transitions.dev) | 46 CSS motion recipes (36 free, 12 Pro), agent skill, Motion Agent linter, Builder                                              | Plain CSS under `.t-*` with a little vanilla JS; self-contained React versions                                     | **Transitions.dev License**: free for any use, but no redistribution "as a competing transitions library, motion pack, or animation kit". Tooling MIT. Site design all rights reserved ([LICENSE](https://github.com/Jakubantalik/transitions.dev), [terms](https://transitions.dev/terms.html)). The pricing page says "MIT core", contradicting the LICENSE: the LICENSE wins | Inspiration only for recipes (Nothing would redistribute them); values are cited as facts |
| [Arc UI](https://uiarc.dev)                | 266 animated components, about 136 to 150 blocks, 14 screens                                                                    | React 19, Radix, Motion 13, CSS modules and CSS variables (no Tailwind), shadcn registry, MCP                      | Free 124 components and 22 blocks: **MIT**, © 2026 Elia Kuratli ([repo](https://github.com/kuratlielia/uiarc)). Pro: Arc Pro license, no redistribution as a library, kit or template ([licence](https://uiarc.dev/license))                                                                                                                                                    | Free: portable with notice. Pro: never                                                    |
| [Kobra](https://kobra.systems)             | "Motion components for React": 120+ components with motion, sound, keyboard and RTL                                             | React, Tailwind v4, Base UI, Recharts (charts from Evil Charts), Web Audio                                         | **Proprietary** ([terms](https://kobra.systems/terms), 27 Oct 2026): 11 free components for personal use only; no redistribution; "Use it to train a model, or feed it to a service that does" is forbidden. No public repository                                                                                                                                               | Inspiration only, from the public site; never fetch its source into an agent              |
| [Evil Charts](https://evilcharts.com)      | Animated chart components for shadcn: 9 chart types on two engines, blocks                                                      | Recharts 3.8 and Apache ECharts 6, motion 12, React 19, Tailwind v4, shadcn registry (302 items)                   | **MIT**, © 2026 Gurbinder ([repo](https://github.com/legions-developer/evilcharts), 3,216 stars)                                                                                                                                                                                                                                                                                | Portable with notice; the engine is a dependency question (§7)                            |

GitHub stars on 2026-12-11:

| Repository      | Stars |
| --------------- | ----- |
| transitions.dev | 6,832 |
| libraries.dev   | 5,434 |
| Evil Charts     | 3,216 |
| beUI            | 2,136 |
| BoardUI         | 1,540 |
| Arc UI          | 1,494 |
| affectUI        | 1,251 |
| Bencho          | 208   |
| HorizonX drops  | 4     |

## 3. Measured facts side by side

"Body" is the most frequent UI font size in the compiled CSS or the sources. "House easing" is the most frequent curve.

| Source            | Fonts                                                           | Body                      | Weights                        | Radius (control / surface)           | Edges and elevation                                                                               | House easing                                                          | Press                                      |
| ----------------- | --------------------------------------------------------------- | ------------------------- | ------------------------------ | ------------------------------------ | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------ |
| affectUI          | Inter by default (token `--aui-font`), system mono              | 13px (159×), 12px (116×)  | 500 dominant, 400, 600, no 700 | 6–7 / 10px                           | Ring `0 0 0 0.5px rgba(0,0,0,.06)` + 1–2px contact; popover adds `0 12px 32px -8px /.16`          | `(0.22,1,0.36,1)` 101×                                                | `scale(0.97)`                              |
| HorizonX          | Inter, ui-monospace                                             | 13px app, fluid `clamp()` | 600, 500, 700                  | 12 / 30px                            | Large soft shadows (`0 20px 70px`), glass blur 4–105px                                            | `(.22,1,.36,1)`; enter `(.16,1,.3,1)`                                 | not verified                               |
| libraries.dev     | Inter UI, Saans display, Roboto Mono                            | 13px                      | ≤ 500                          | 8–12px, pills 50px                   | Inset ring `0 0 0 1px rgba(0,0,0,.04–.06)`; card `0 1px 3px /.04`                                 | `(0.22,1,0.36,1)` ~50×                                                | 0.96 / 0.97 / 0.98 / 0.99 by size          |
| Bencho            | Inter UI, Plus Jakarta Sans heads, no mono in UI                | 13px (312×), 14px         | 500 (656×)                     | 999px pills (428×), 20px             | Ring `0 0 0 1px rgba(23,24,26,.08)` (149×); "no drop shadows"                                     | `(.22,1,.36,1)` 283×; overshoot `(.24,1.34,.38,1)`                    | `scale: .96`                               |
| BoardUI           | Inter, JetBrains Mono                                           | 14/20                     | 400–700                        | 10px (`2lg`) / 16–20px               | Multi-layer hairlines (`0 0 1px /.32` + `0 1px 12px /.06`), inset top highlight                   | `(.22,1,.36,1)`                                                       | 0.98; press 220ms, release 420ms           |
| beUI              | Plus Jakarta Sans heads, Inter body, JetBrains Mono for numbers | 14/20                     | ≤ 600                          | Pills / 16px, concentric inner radii | Hairline border `oklch(15% 0 0 / .06)`; **one** shadow `0 8px 24px -8px /.16` for floating panels | Enter `(0.16,1,0.3,1)`; springs as tokens                             | `scale(0.97)` over 120ms                   |
| transitions.dev   | Inter, Saans display, Roboto Mono                               | 13px                      | 500, 400                       | 12px cards, pills                    | Ring `0 0 0 1px /.06` + `0 2px 6px /.05` + `0 4px 42px /.06`                                      | `(0.22,1,0.36,1)` 79×                                                 | 0.96–0.99 by component                     |
| Arc UI            | Geist display, Inter body                                       | 0.875rem                  | 400 and 500 only               | 18 / 26–34px                         | 1px border `oklch(93.5%)` + rest `0 1px 2px /.035`                                                | Standard `(.22,1,.36,1)`, enter `(.16,1,.3,1)`, exit `(.7,0,.84,0)`   | Size-aware: 0.985 / 0.97 / 0.96            |
| Kobra             | ABC Diatype (400 and 700 only), Departure Mono (pixel)          | `text-sm`, 10–11px labels | 400 and 700                    | 10px, pills (525×)                   | "Raise" stack: inset lip + inset shade + 1px edge + three contact shadows, tinted per variant     | `(.23,1,.32,1)`, per-component tokens                                 | Push: lift 5px, press 110ms, release 190ms |
| Evil Charts       | Geist, JetBrains Mono for values                                | `text-xs` ticks           | —                              | 0.525rem                             | Tooltip `border/50` + `shadow-xl`                                                                 | motion `[0,0.7,0.5,1]` for reveals                                    | —                                          |
| **Nothing today** | System stack (Neutral), per-theme fonts                         | 14px (`--nt-font-size`)   | heading 600                    | 8 / 12px                             | Opaque border mixed from foreground; blurred drop shadows, no ring                                | Standard `(0.2,0,0,1)`; enter `(0.16,1,0.3,1)`; exit `(0.7,0,0.84,0)` | `translateY(0.5px)`                        |

### 3.1 Per-source notes

- **affectUI.**
  - It is the most measurable source and the closest to Nothing's temperament.
  - Neutrals are alpha-based (ink `rgba(0,0,0,.88)`, muted `.45` and `.61`, border `.06`), and the primary is a near-black chip, not a brand hue.
  - Controls are 24, 28 and 32px tall, and grow to 32, 34 and 36px under `pointer: coarse`.
  - When a label changes, the button's width glides and the new label blurs in (`blur(3px)`, 480ms).
  - Every skeleton shares one sweep (`background-attachment: fixed`) and fades in "a beat late".
  - `prefers-reduced-motion` is handled in 122 of 132 free files.
  - It leans on glow and glass in its illustrations (Frost/Glow Cloud), which Nothing does not take.
- **HorizonX** is the counter-example in this set. Glass is its core idiom (`--blur-glass-xs…xl` from 4px to 105px),
  with large soft shadows and 30px cards. What it does well: its effects pause off-screen and respect reduced motion,
  and it has an agent-state orb with a `state` prop (idle, listening, thinking, speaking, error).
- **libraries.dev.**
  - The site's design system is "ported from transitions.dev" and shares its tokens.
  - It is dark only, with one blue accent and a dot-grid texture under the effect thumbnails.
  - Its effects (border beam, thinking orbs, gooey) are product flourishes, outside a component library's scope.
- **Bencho.**
  - Its rule is written in a CSS comment: "a faint hairline (no drop shadows on the bench)".
  - Neutrals are warm off-white (`#f7f7f6`, `#f1f1f0`), dark mode is true black, and accents are named by role
    (`--signal`, `--ok`, `--ember`).
  - It ships seven loaders and three delete patterns: hold to delete, dust delete and inline confirm.
  - Physical metaphors (page peel, crumpled receipt) are its signature, and outside Nothing's scope.
- **BoardUI.**
  - Its shadows are copied 1:1 from Figma, as stacked hairlines with an inset top highlight on selected and pressed
    states.
  - Its press is slow to release (220ms in, 420ms out), which reads as physical.
  - It still uses Inter, and its primary buttons have 180° gradients. Nothing does not take the gradient.
- **beUI** writes its rules down, which makes it the best source for guidelines:
  - "Every control is a pill", with the concentric rule "inner radius = outer − padding".
  - Cards have "no shadow, no gray fill", and there is one shadow in the system.
  - Its brand rules ban purple, violet, indigo, fuchsia and the Sparkles icon.
  - Motion tokens are a closed set: "No inline curves or one-off springs".
  - Exits are faster than entrances and mirror them; blur goes up to 10px at most.
  - It still ships a `.glass` utility, used about 26 times.
- **transitions.dev**
  - It is the motion reference (§6). It enumerates every transitioned property and never uses `transition: all`.
  - It collapses every recipe to an instant change under reduced motion "while the functional result still happens".
  - Its Motion Agent flags `transition: all`, hard-coded `0.3s` and missing reduced-motion guards.
- **Arc UI.**
  - Its written motion rules are the strictest. Examples: "If an animation explains nothing, remove it". Anything that
    reports state lands with no overshoot. "One continuous gesture per interaction". "One orchestrated entrance per
    page at most".
  - Its press scale depends on the button's size, and buttons that anchor a menu never scale.
  - Its chart palette is derived from the accent and checked for colour-vision deficiency.
  - It still uses a lavender-to-peach brand gradient and sells glass cards in Pro.
- **Kobra.**
  - It serves only two weights, remapping `medium` to 400 and `semibold` to 700, so there is no 500/600 grey zone.
  - It uses `tabular-nums` 278 times on its homepage and a pixel mono for labels.
  - Its "raise" shadow stack gives buttons a lip and a contact shadow tinted per variant.
  - Its chart ramp has one hue, re-tuned for dark mode.
- **Evil Charts.** Covered in §7.

### 3.2 What they still do that reads as generic (not taken)

- **Inter everywhere.** Eight of the ten use it for UI text. Their distinctiveness comes from what is around the font,
  which supports Nothing's choice to keep the font a theme variable rather than a default.
- **Glass and blur.** HorizonX (core), beUI (`.glass`), Evil Charts (`frosted-glass` tooltip), Arc Pro. DESIGN.md
  already forbids them in the site chrome, and the KNOWN_ISSUES WebKit freeze is one more reason.
- **Decorative colour.** BoardUI's gradient buttons, Arc's lavender-to-peach gradient, Evil Charts' opt-in glow
  (`feGaussianBlur stdDeviation 10`), affectUI's glow illustrations.
- **Sound.** Synthesised UI sounds (Kobra, beUI, Bencho). A library should not make noise by default. If ever offered,
  it would be an opt-in package outside `ui`.
- **Looping decoration.** Animated dashed strokes and shimmering brand text. These are covered by DESIGN.md's "no
  looping decoration" rule.

## 4. The anti-slop recipe in one list

Recommendations derived from §3. Each line names the sources that do it.

1. Neutrals are achromatic or alpha-based. One accent, rationed to action, focus, selection and the current location.
   _All ten._
2. Edges are hairline rings at 4 to 8% ink. One soft shadow, only on what floats. _affectUI, Bencho, transitions.dev,
   libraries.dev, BoardUI, beUI, Arc._
3. Two or three weights, none above 600. Tracking −0.01em on UI text. _Kobra, Arc, libraries.dev, beUI, Bencho,
   affectUI._
4. Every number that changes is tabular. _Kobra, affectUI, beUI, Evil Charts._
5. Dense controls (28 to 36px), larger under `pointer: coarse`. _affectUI, BoardUI, beUI._
6. Nested radii are concentric. _beUI, affectUI._
7. Motion uses one house curve, exits faster and smaller than entrances, a press that depends on size, and blur only
   for swaps. _transitions.dev, Arc, beUI, affectUI, libraries.dev._
8. States are designed: late skeletons, empty states, copy feedback in place, inline confirmation. _affectUI, Bencho,
   Arc, beUI, transitions.dev._

## 5. Mapping to Nothing

### 5.1 The ten base variables (UIL-110, direction D)

UIL-110 approved direction D (hybrid; AA guaranteed by construction; Chrome 131, Firefox 133, Safari 18). The variable
names below are the task's working list (font, text base, space unit, density, radius base, accent, on-accent, bg,
surface, text, icon stroke). The ADR fixes the final names; this table maps ideas to them, not to final identifiers.

| Base variable    | What the references add                                                                                                 | Derived tokens it should drive                                                                                                                                                    | Components and blocks fed                                                                                   |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| **font**         | Keep it a variable (not Inter by default). Add a numeric setting: `font-variant-numeric: tabular-nums` on numeric parts | `--nt-font-numeric` (proposed: `tabular-nums`), applied by components, not globally                                                                                               | Badge counts, Progress value, Pagination, Table numeric cells (UIL-89), Slider value (UIL-83), Stat, charts |
| **text base**    | 13px dense UI is the norm in the references; Nothing's 14px stays the Neutral default                                   | Already `--nt-text-*` via `--nt-font-scale`. Add a weight cap: `--nt-font-weight-strong` (one strong weight) next to `--nt-font-weight-heading`                                   | Text, Heading (UIL-95), every label                                                                         |
| **space unit**   | 4px grid everywhere                                                                                                     | Unchanged (`--nt-spacing`)                                                                                                                                                        | —                                                                                                           |
| **density**      | Control heights 28 to 36px; +4px under `pointer: coarse` (affectUI)                                                     | `--nt-control-height` × density, plus a `@media (pointer: coarse)` step on the density factor, in tokens and not per component                                                    | Button, Input, Select (UIL-25), ToggleGroup (UIL-93), Table rows                                            |
| **radius base**  | Concentric nesting (inner = outer − padding)                                                                            | `--nt-radius-inner: max(0px, calc(var(--nt-radius-surface) - var(--nt-<part>-padding)))` as a pattern documented per component; no new global token unless two components need it | Card (UIL-88), Dialog, Popover, Menu items (UIL-80), CommandPalette rows (UIL-94)                           |
| **accent**       | Rationed. Chart series derived from it in OKLCH (Arc)                                                                   | `--nt-chart-1…5` from `oklch(from var(--accent) …)` with lightness and hue steps; CVD-checked in `contrast.test.ts`                                                               | Charts package (§7), Progress, Slider range                                                                 |
| **on-accent**    | —                                                                                                                       | Unchanged                                                                                                                                                                         | —                                                                                                           |
| **bg / surface** | Depth by tone first (DESIGN.md already says it)                                                                         | Unchanged                                                                                                                                                                         | Card, Sidebar block (UIL-100)                                                                               |
| **text**         | Edges as alpha of the text colour                                                                                       | `--nt-ring: color-mix(in oklab, var(--nt-foreground) 8%, transparent)` and `--nt-ring-strong` (12%). `--nt-shadow-xs` becomes ring + contact                                      | Card, Popover, Dialog, Input at rest, Tooltip, Toast (UIL-85)                                               |
| **icon stroke**  | Icon swaps cross-fade with blur and scale (beUI, transitions.dev "Icon swap")                                           | Motion tokens (§6), not the stroke                                                                                                                                                | IconButton state swap, CopyButton, Switch thumb icon, Checkbox                                              |

Motion is not among the ten. The references treat it as a closed set of tokens per theme (beUI: "No inline curves or
one-off springs"). **Proposal:** keep motion at theme level (`--nt-motion-duration`, `--nt-motion-easing`,
`--nt-motion-scale` already exist) and add the tokens of §6.2 there. This is an open point for the UIL-110 ADR.

### 5.2 What changes in today's tokens (proposed, not done here)

| Today                                                                                 | Observed in the references                                                                         | Proposed                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--nt-shadow-xs: 0 1px 2px …` and up, all blurred, no ring                            | Ring + contact, one floating shadow                                                                | `--nt-shadow-xs: 0 0 0 1px var(--nt-ring), 0 1px 2px …`. Popover and dialog shadows keep their blur but start with the ring                                                                              |
| `--nt-border` opaque mix of foreground into background at 12%                         | Alpha ink (affectUI, beUI, Bencho)                                                                 | Keep the opaque mix for borders (it holds 3:1 on `--nt-border-control`, AA). Add the alpha ring for surfaces that sit on any background (nested themes, plates)                                          |
| Button press `translateY(0.5px)`                                                      | `scale(0.96–0.985)` by size; no scale on menu triggers                                             | `--nt-button-press-transform: scale(var(--nt-press-scale))`, with `--nt-press-scale` 0.97, 0.985 for wide or block buttons, 0.96 for icon buttons, `none` when `aria-haspopup` or `aria-expanded` is set |
| No `font-variant-numeric` anywhere                                                    | `tabular-nums` on every changing number                                                            | Set it on numeric parts (see §5.1)                                                                                                                                                                       |
| Tooltip delay 600ms, skip 300ms, exit `--nt-duration-fast` (96ms) with `--nt-ease-in` | transitions.dev: in after a short delay, 150ms; **out in 50ms**; travels between triggers in 160ms | Exit duration `calc(var(--nt-duration-fast) * 0.5)`; keep 600 / 300 (they match Radix and the APG). Travel between triggers: later, on Popper                                                            |

## 6. Motion guidelines for `ui`

### 6.1 Rules

These are informed by transitions.dev, Arc, beUI and affectUI, and fit to Nothing's existing tokens. They are
recommendations until the motion task (UIL-141) lands them in DESIGN.md and AGENTS.md.

1. **Motion explains cause and effect** (Arc). If removing an animation loses no information, remove it. One
   orchestrated entrance per page at most (already DESIGN.md, the Seam sweep).
2. **Only `transform`, `opacity` and `filter` move**, each property named in `transition-property`. Never
   `transition: all`. Heights animate through `grid-template-rows: 0fr → 1fr` (transitions.dev Accordion), not
   `height: auto` hacks.
3. **Durations and curves come from tokens.** No literal `ms` or `cubic-bezier` in component CSS (Motion Agent rule).
4. **Exits are faster and smaller than entrances.**
   - Enter: `--nt-duration-normal` with `--nt-ease-out`, from `--nt-motion-scale-enter` (0.97) and
     `--nt-motion-distance` (8px).
   - Exit: `--nt-duration-fast` with `--nt-ease-in`, to `--nt-motion-scale-exit` (0.99) and half the distance.
   - Today popover, dialog and tooltip exit to the same scale they enter from (0.97, 0.98, 0.96).
5. **Presses are immediate and depend on size.** The press lands in `--nt-duration-fast`; the release may be slower
   (BoardUI 420ms, Kobra 190ms). Scale by size (§5.2). Triggers that open a layer do not scale; they answer with
   colour.
6. **No overshoot on anything that reports state** (Arc): checkbox, switch, progress, toasts and validation land
   without bounce. A theme may enable overshoot for playful feedback only through `--nt-ease-overshoot`, which equals
   `--nt-ease-out` in Neutral.
7. **Content swaps cross-fade with a small blur.** For example a label that changes, an icon that swaps, or a
   copy → copied state. Use `filter: blur(var(--nt-motion-blur))` with a 2px default and 4px at most, and opacity
   0 → 1 with a 2 to 4px rise. Never blur large surfaces (the WebKit freeze in KNOWN_ISSUES).
8. **Stagger is short and bounded.** 40ms per item, a total under 400ms (Arc). Lists longer than ten items do not
   stagger.
9. **Reduced motion keeps the meaning.**
   - Today `--nt-motion-reduce: 0` zeroes every duration, so nothing fades either. That is safe, but fades are not
     vestibular triggers.
   - beUI and Arc keep opacity and colour and drop movement, scale and blur. transitions.dev drops everything.
   - **Recommendation:** split the factor. Use `--nt-motion-reduce` for movement (distance, scale, blur → 0) and keep
     opacity at `--nt-duration-fast`.
   - This change is visible, so it gets its own ADR line in the motion task.
10. **Nothing depends on motion alone** (transitions.dev). Every animated state change also changes a static property
    (`data-state`, text, icon, colour).

### 6.2 Proposed motion tokens

All at theme level, multiplied by the existing scale and reduce factors.

| Token                     | Neutral value          | Source of the value                                                               |
| ------------------------- | ---------------------- | --------------------------------------------------------------------------------- |
| `--nt-motion-distance`    | 8px (4px for tooltips) | transitions.dev distances 4/6/8/12; Arc dialog y 8 → exit y 4                     |
| `--nt-motion-scale-enter` | 0.97                   | transitions.dev dropdown 0.97, modal 0.96; Arc dialog 0.96                        |
| `--nt-motion-scale-exit`  | 0.99                   | transitions.dev dropdown close 0.99; Arc 0.98                                     |
| `--nt-motion-blur`        | 2px                    | transitions.dev 2/3/8px, affectUI 3px, beUI ≤ 10px                                |
| `--nt-motion-stagger`     | 40ms                   | transitions.dev, Arc word stagger 0.04s                                           |
| `--nt-press-scale`        | 0.97                   | affectUI, beUI, libraries.dev medium                                              |
| `--nt-ease-overshoot`     | `= --nt-ease-out`      | Themes that want it: `cubic-bezier(0.34, 1.36, 0.64, 1)` (transitions.dev bounce) |

The house curve `cubic-bezier(0.22, 1, 0.36, 1)` appears in seven sources (affectUI, HorizonX, libraries.dev, Bencho,
BoardUI, transitions.dev, Arc). Nothing's `--nt-ease-out` `(0.16, 1, 0.3, 1)` is a slightly sharper sibling, the
same as beUI's and Arc's enter curve. **Recommendation:** keep Nothing's curves. Changing them would be taste, not a
gap.

### 6.3 Per component

| Component                             | Today                        | Guideline                                                                                                                                                                                                     |
| ------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Button                                | Press `translateY(0.5px)`    | Size-aware press scale; no scale on layer triggers. A label change uses the swap (rule 7); a loading label cross-fades                                                                                        |
| IconButton                            | —                            | Icon swap: old icon out (opacity, scale 0.8, blur), new in; 150ms in, 100ms out                                                                                                                               |
| Tooltip                               | 600 / 300ms delay, exit 96ms | Exit half of fast (about 50ms), exit scale 0.99                                                                                                                                                               |
| Popover, Menu (UIL-80)                | In from 0.97 and out to 0.97 | Out to 0.99 with half distance; origin from Popper (already done)                                                                                                                                             |
| Dialog, AlertDialog (UIL-86)          | In y + 0.98, out 0.98        | In from y 8 + 0.97, out to 0.99 with no y                                                                                                                                                                     |
| Drawer (UIL-87)                       | —                            | Slide the full width with `cubic-bezier(0.32, 0.72, 0, 1)` (beUI `EASE_DRAWER`, Kobra toast morph): add `--nt-ease-drawer`                                                                                    |
| Tabs                                  | —                            | Indicator slides between tabs (transform, not `left`/`width`)                                                                                                                                                 |
| Accordion (UIL-84)                    | —                            | `grid-template-rows` 0fr → 1fr, content opacity after 40ms                                                                                                                                                    |
| Toast (UIL-85)                        | —                            | Stack "paper behind paper" (Bencho, transitions.dev Banner stacking): enter 350ms, exit 250ms, expand on hover or focus                                                                                       |
| Checkbox, Switch                      | Stroke draw with ease-out    | Keep; no overshoot (rule 6)                                                                                                                                                                                   |
| Skeleton, Spinner (UIL-91, in review) | —                            | Appear after a 150 to 300ms delay so fast loads never flash. One sweep shared by every skeleton (`background-attachment: fixed`, affectUI). Reveal with 2px blur over 400ms (transitions.dev Skeleton reveal) |

## 7. Chart guidance for a future charts package

Evil Charts is the main source, completed by Arc (palette), Kobra (single-hue ramp) and BoardUI (chart cards). Where
the sources fall short on accessibility, Nothing's ground rules ("accessibility is never traded for speed") decide.

**Package and engine.**

- Charts are a separate package (`@getnothing/charts`), not part of `ui`, because every chart engine is a runtime
  dependency and `ui` allows only `@floating-ui/dom` (ADR-005).
- The engine is an ADR decision:
  - Recharts, a peer dependency, like Evil Charts and BoardUI.
  - Own SVG with d3-scale and d3-shape, like beUI's custom SVG.
  - ECharts, a canvas engine, which is harder to make accessible.
- **Decided in ADR-022:** our own SVG with d3-scale and d3-shape, not the Recharts recommended here. Recharts is 6×
  larger and client-only, and its API would enter our contract; what Evil Charts gives us is values, which may be cited.

**Colour.**

- Series colours are tokens, `--nt-chart-1…5`, in `light-dark()`.
- They are derived from the accent (Arc): series 1 is the accent, the next series step hue and lightness. ADR-022 does
  this at build time, not with relative colour: Neutral's accent is grey, and no single formula passes the gate for
  every hue.
- A sequential variant uses one hue with a lightness ramp (Kobra: hue 262.9, L 36% to 64.5%, re-tuned for dark).
- `contrast.test.ts` checks two things:
  - Every series against the surface at 3:1, the non-text contrast criterion of WCAG 1.4.11.
  - Every pair of series for colour-vision deficiency (Arc: ΔE ≥ 9).
- Evil Charts' per-series `{ light, dark }` hex arrays are not taken: they bypass themes.

**Axes and grid.**

- No axis line and no tick line.
- A horizontal grid only, dashed `3 3`, in `--nt-border` at half strength.
- Ticks in `--nt-text-subtle` at `--nt-text-xs`, with `tabular-nums`.
- `minTickGap` of 8 or more, so labels never collide.

**Marks.**

- Line strokes 1.5px. Evil Charts' 0.8px default is too faint for 3:1 at small sizes.
- Area fill is the series colour from 10% to 0% top to bottom.
- Bar radius `--nt-radius-sm` (4px in Neutral; Evil Charts uses 2px).
- Hatched, dotted and duotone fills are offered as **patterns that encode the series**:
  - With more than one series, each series gets a pattern automatically, so colour is never the only cue.
  - Evil Charts offers patterns but never assigns them; this is its main accessibility gap.

**Tooltip.**

- The Popover surface (ring, `--nt-shadow-popover`), not glass.
- Values right-aligned with `tabular-nums`; the indicator is a dot or line in the series colour beside the series name.
- Opens on hover and on keyboard focus of a data point. Exit 50ms as for Tooltip.

**Legend.**

- One `button` per series with `aria-pressed`, toggled by keyboard.
- Unselected series dim to 30% and gain the "unselected" pattern.
- Evil Charts' legend is a click-only `div`.

**Accessibility.**

- Every chart takes a required `title` and an optional `description`, and renders `role="img"` with `aria-label`, or
  `role="group"` when points are focusable.
- Data points are reachable with arrow keys (roving focus, as the Evil Charts heatmap does).
- A visually hidden data table, or a "Show data" toggle, renders the same data.
- Missing in every source except the heatmap.

**Motion.**

- One mount reveal: a mask from the start of the x axis, `--nt-duration-slower` (384ms in Neutral; Evil Charts uses
  1s).
- Bars grow with a 40ms stagger (`--nt-motion-stagger`), capped at a 400ms total.
- No animated dashed strokes, no glow, no looping shimmer on data.
- Under reduced motion, data appears at once. Evil Charts misses this on pie, radar, radial and sankey; Nothing does
  not.

**Loading and empty.**

- Loading: a skeleton series with the shared sweep (§6.3); axes and tooltip hidden; a polite live region says
  "Loading chart".
- Empty: a dedicated state inside the plot area (EmptyState component, §8). Evil Charts has none.
- Error: the same slot, with a retry action.

**First chart types.**

- Area, Line, Bar (with stacked), Donut and Sparkline.
- Then Heatmap (calendar) and Radial.
- Sankey and Radar wait for demand.

## 8. Gaps and board tasks

These are compared with `src/components`, `docs/COMPONENTS.md` and the board. Already covered, not duplicated:

- Combobox, Menu, RadioGroup, Textarea, Slider, Accordion, Toast, AlertDialog, Drawer, Card, Table, Avatar,
  Progress/Spinner/Skeleton, Breadcrumb/Pagination, ToggleGroup (segmented control), CommandPalette, Text/Heading/Link
  and the blocks (UIL-79 to UIL-101).
- Alert (UIL-44), Kbd (UIL-45), Steps (UIL-46) and animated icons (UIL-33).

| Board task                                                                                           | Seen in                                                                                                             | Why Nothing needs it                                                                                                                                                | Depends on                 |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| UIL-141 **Motion v2: tokens, asymmetric exits, size-aware press, reduced-motion split, motion lint** | transitions.dev, Arc, beUI, affectUI                                                                                | Recommendation 2. Touches every overlay. Includes a `styles.test.ts` rule against `transition: all` and literal durations or curves                                 | —                          |
| UIL-142 **Surface geometry: hairline ring tier and concentric radii**                                | affectUI, Bencho, beUI, transitions.dev, BoardUI                                                                    | Recommendation 1. Shadow tiers and `--nt-ring` derived from the text variable                                                                                       | UIL-110 (derivation scope) |
| UIL-143 **Tabular numerals and a weight cap in the type tokens**                                     | Kobra, affectUI, beUI, Arc                                                                                          | Recommendation 3                                                                                                                                                    | UIL-110                    |
| UIL-144 **EmptyState component**                                                                     | affectUI, Arc, BoardUI (TagGroup), Kobra                                                                            | COMPONENTS.md lists it; UIL-101 is the empty-state _block_ and needs the component                                                                                  | —                          |
| UIL-145 **CopyButton component**                                                                     | affectUI, beUI, Arc, transitions.dev                                                                                | COMPONENTS.md lists it; code blocks on every getnothing site use one; it is the reference icon-swap pattern                                                         | Motion v2 (swap tokens)    |
| UIL-146 **Stat and animated number**                                                                 | Kobra, beUI, transitions.dev (Number pop-in, Spinning counter), affectUI (number ticker), BoardUI (count-up)        | COMPONENTS.md lists Stat; the dashboard block (UIL-100) needs it                                                                                                    | Tabular numerals           |
| UIL-147 **Charts: ADR for the package, engine and chart tokens**                                     | Evil Charts, Arc, BoardUI, Kobra                                                                                    | §7. COMPONENTS.md lists Charts; the dashboard block needs at least a sparkline                                                                                      | Motion v2, EmptyState      |
| UIL-148 **Inline and hold-to-confirm for destructive actions**                                       | Arc (Hold to confirm, Confirm morph), Bencho (Hold to delete, Inline confirm)                                       | A lighter alternative to AlertDialog for reversible or low-stakes deletes. Needs an accessible hold pattern (keyboard: hold Enter or Space, with a timer announced) | AlertDialog (UIL-86)       |
| UIL-149 **Scope AI interface components**                                                            | All but Evil Charts: thinking state, streaming text, tool call card, reasoning, context meter                       | Every reference treats these as first-class. Scope only: list, APG mapping (live regions), and which belong in `ui` vs a separate package                           | —                          |
| UIL-150 **Blocks: notification center and usage/billing**                                            | BoardUI (Notification Center), affectUI (usage meter, cost waterfall), Arc (billing blocks), Bencho (context meter) | Complements UIL-97 to UIL-101 (UIL-117 asks for page and block inspiration tasks)                                                                                   | UIL-96                     |

Not proposed:

- Sound, glass, WebGL effects (orbs, beams, shaders) and physics toys (slingshot, page peel).
- Casino games.
- Mascots and illustrations: outside a component library, or against DESIGN.md.

## 9. Rules for reuse

- **Values are facts.** A duration, a cubic-bezier, a radius or a ratio may be used with the source cited in this
  document or in the commit body.
- **MIT code is ported only with its notice.** This applies to affectUI free, Bencho free (not its name, mark or
  photos), BoardUI free, beUI free, Arc free, libraries.dev libraries and Evil Charts.
  - The ported file starts with a comment naming the source URL, the commit and the copyright line.
  - The copyright line is added to the package's third-party notices.
  - The PR says what was ported.
- **Never port** any Pro or paid item, HorizonX (Drops licence forbids design-system packages; Elastic Mesh aside),
  Kobra (proprietary, forbids AI ingestion), transitions.dev recipes (no redistribution as a motion kit) and
  libraries.dev models (model licence).
- **Re-check the licence** at the source on the day of any port. Three of these licences were updated in October and
  November 2026.

## 10. Sources

All accessed 2026-12-11.

- affectUI: <https://www.affectui.com>, <https://www.affectui.com/pricing>, <https://www.affectui.com/license>,
  <https://github.com/flohoeller/affectui>
- HorizonX: <https://horizonx.so>, <https://horizonx.so/terms>, <https://horizonx.so/docs>,
  <https://github.com/Mdx2025/horizonx-drops>
- libraries.dev: <https://libraries.dev>, <https://libraries.dev/pro.html>, <https://libraries.dev/terms.html>,
  <https://github.com/Jakubantalik/Libraries.dev>
- Bencho: <https://bencho.dev>, <https://bencho.dev/about>, <https://bencho.dev/licence>,
  <https://github.com/cabralorenzo/bencho>
- BoardUI: <https://www.boardui.com>, <https://www.boardui.com/license>, <https://github.com/BoardUI/boardui>
- beUI: <https://beui.dev>, <https://beui.dev/terms>, <https://github.com/starc007/ui-components>
- transitions.dev: <https://transitions.dev>, <https://transitions.dev/pro.html>,
  <https://transitions.dev/terms.html>, <https://transitions.dev/detail.html?doc=accessibility>,
  <https://github.com/Jakubantalik/transitions.dev>
- Arc UI: <https://uiarc.dev>, <https://uiarc.dev/pricing>, <https://uiarc.dev/license>, <https://uiarc.dev/llms.txt>,
  <https://uiarc.dev/r/skills/arc/motion.md>, <https://github.com/kuratlielia/uiarc>
- Kobra: <https://kobra.systems>, <https://kobra.systems/pricing>, <https://kobra.systems/terms>
- Evil Charts: <https://evilcharts.com>, <https://evilcharts.com/docs>,
  <https://github.com/legions-developer/evilcharts>
