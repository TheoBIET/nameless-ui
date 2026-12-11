# @getnothing/ui

## 0.23.0

### Minor Changes

- 3c596e0: Fix the Feed, FieldError, Meter and chart token follow-ups from review. `clearAnnouncer({ id })` drops only the unspoken messages with that id, and FieldError uses it so an error fixed before its turn in the queue is never spoken. Meter segments sit in a fill as long as the value, with gaps capped at half of it, so nothing draws past a tiny value. Feed's Ctrl+Home and Ctrl+End skip `inert` and `aria-hidden` content, so they stay inside a modal (`getTabbables` skips them everywhere). When a dialog opened from an article deletes it, focus goes to the article that took its place, and FocusScope no longer takes back a focus put somewhere else after its trigger was removed. Feed and Dialog report a missing accessible name in development only. The chart palette gate now also sweeps pale and very dark custom accents.

## 0.22.0

### Minor Changes

- dd92dc1: Add StreamingText (experimental), the first component of the new `ai` category: text that grows while a response streams in. Plain paragraphs by default, or your own Markdown renderer through `render(text, { streaming })` (none is bundled). It is never a live region: `aria-busy` while streaming, an `aria-hidden` caret that stops blinking under reduced motion and disappears at the end, and `onBlock(blockText, block)` once per completed paragraph, heading, list item or closed code fence, in plain text and with code blocks reported as "Code block, N lines" (`getCodeBlockLabel` to translate), ready for `announce()`. No per-token fade, stable paragraph nodes, and the caret is never a scroll anchor. The registry, llms.txt and the docs sidebar list `ai` components on their own, and the metadata check keeps them `experimental`.

## 0.21.0

### Minor Changes

- 679717d: Add EmptyState: an icon on a soft tile, a title, one line of text and up to two actions (`EmptyStateIcon`, `EmptyStateTitle`, `EmptyStateDescription`, `EmptyStateActions`). Two variants, `inline` for a table, a list or a chart plot area and `page` for an empty page. The title's heading level is set with `level` (default 2). No live region: the consumer announces results that become empty, e.g. with `announce()`. Server-safe parts, each with `asChild`.

## 0.20.1

### Patch Changes

- 93b48a8: The documentation site reads in English, French and Spanish, component pages included: each component's prose is translated in `<slug>.meta.fr.ts` and `<slug>.meta.es.ts` next to its meta. The registry never installs those files.

## 0.20.0

### Minor Changes

- b2e8868: Add chart colour tokens: `--nt-chart-1` to `--nt-chart-5` for series and `--nt-chart-sequential-1` to `-5` for a one-hue ramp, generated for every theme from `--nt-primary` and checked in CI for 3:1 on the surfaces and for distinct series under protanopia, deuteranopia and tritanopia. `chartPalette({ anchor, hue, surfaces })` in `@getnothing/ui/tokens` generates them for a custom accent, and `ThemeDefinition.chartHue` seeds the palette of a theme whose accent is grey.

## 0.19.4

### Patch Changes

- 25f13c6: Add the headless Feed primitive (WAI-ARIA APG Feed), as `FeedPrimitive` in `@getnothing/ui/primitives`: `Root` (`role="feed"`), `Article` (`<article>` with `aria-posinset` from `position` and `aria-setsize` from the root's `setSize`, `-1` when unknown), `Label` and `Description` (wired to `aria-labelledby` and `aria-describedby`). `busy` sets `aria-busy="true"` while articles are added in several DOM operations; the feed is not a live region. Page Down and Page Up move focus between articles, Ctrl+End and Ctrl+Home move to the focusable element just after or before the feed; the keys are ignored during IME composition, in text fields and with other modifiers. One article is the tab stop (roving: the one focused last, or the first, or the last with `tabStop="last"`), and when the focused element is removed, focus moves to its article or to the article that took its place. `Primitive.article` is added.

## 0.19.3

### Patch Changes

- f112fdf: Fix the live announcer and Meter follow-ups from review: a short Button load now says only the button's name (a message with an `id` also replaces one waiting between the clear and the set), Button names itself from `aria-labelledby` before `aria-label`, Meter segments fit their gaps inside the filled length (no clipped last segment at 100 %), Meter warns in development when it has no accessible name, and Textarea's count and FieldError now speak through the shared announcer instead of their own live regions.

## 0.19.2

### Patch Changes

- c0f61eb: Add a shared live announcer. `announce(message, { politeness, id })` speaks to screen readers through two visually hidden regions, polite and assertive, mounted once per document and kept visible while a modal is open. Messages are queued in order, one per second at most (`configureAnnouncer({ minInterval })`); a message with an `id` replaces a queued one with the same id; a repeated message is spoken again, and the same text within 500 ms is dropped. `clearAnnouncer()` drops the queue, `<LiveAnnouncer />` (or `mountAnnouncer()`) inserts the regions up front, and all of it is a no-op on the server. `Button` now announces `loadingLabel` (default `'Loading'`) when `loading` starts on the focused button, and its name when it ends.

## 0.19.1

### Patch Changes

- 3c94307: Breadcrumb shrinks to the space its grid or flex parent gives it instead of its longest label, so its items truncate or wrap at 320 px. The stories of Link, Avatar, Breadcrumb, Heading, Pagination, Progress, Text and Textarea fit a 320 px viewport at 200 % and 400 % zoom.

## 0.19.0

### Minor Changes

- e5a8514: Add Meter (experimental): a value in a known range, following the WAI-ARIA meter pattern on a styled `div` (`role="meter"`, `aria-valuetext` from `getValueLabel`). `low`, `high` and `optimum` work as on the native `<meter>` and set `data-state` to `optimum`, `suboptimal` or `critical`; the last two always show an icon, never colour alone. Optional stacked `segments`, described in text by `MeterLegend`. Server-safe, tabular numbers, no tween under reduced motion.

## 0.18.0

### Minor Changes

- 6232089: Add Progress, Spinner and Skeleton, three server-safe loading components. Progress: a linear `role="progressbar"`, determinate or indeterminate (leave `value` out), with `max`, `getValueLabel` for `aria-valuetext`, three sizes and six tones; it fills from the inline start. Spinner: a ring in the current text colour inside a `role="status"` region with a visually hidden `label` (`null` makes it decorative). Skeleton: an `aria-hidden` placeholder in `rect`, `text` or `circle` shape, or wrapping the real content (made inert) to take its exact size until `loading` turns false. Under reduced motion the indeterminate bar fades in place, the spinner turns slowly and the skeleton holds still; all three stay visible in forced-colors mode.

## 0.17.0

### Minor Changes

- 6e73ecd: Add Textarea: a multi-line text input with the same contract as Input (Field integration, invalid, disabled and read-only states, sizes sm to lg). Optional auto-resize between `rows` and `maxRows` lines with CSS `field-sizing: content`, measured in script where the browser lacks it. Optional character count (`showCount`) against `maxLength`, described to assistive technology and announced politely once typing pauses.

## 0.16.0

### Minor Changes

- 0bf110b: Add Avatar and AvatarGroup. Avatar loads its image off-screen and shows it only once loaded; until then, or when it fails, it shows the initials of `alt` (named after it, not spelled out) or a person icon, optionally after `delayMs`. Six sizes (24 to 64 px), circle or square, and a presence dot (`online`, `away`, `busy`, `offline`) drawn with one shape per status and labelled for assistive technology. AvatarGroup overlaps avatars and shows a "+N" count past `max` (or `total`), named "N more" (`countLabel` to translate). The headless parts are exported as `AvatarPrimitive` (Root, Image, Fallback, useImageLoadingStatus); the server renders the fallback and hydration never mismatches.

## 0.15.0

### Minor Changes

- 9a468d6: Add Text, Heading and Link: server-safe typography on the type-scale tokens. Text takes a size, a weight and a tone that inherit until set, and truncates to one line or clamps to a number of lines. Heading keeps its level (`<h1>`…`<h6>`) apart from its visual size. Link is underlined by default, renders a router link with `asChild`, and with `external` opens a new tab, shows an arrow that never wraps alone and adds a hidden "(opens in a new tab)" to its accessible name.

## 0.14.0

### Minor Changes

- d50d7d2: Add Breadcrumb and Pagination, server-safe and link-agnostic through `asChild`. Breadcrumb is a `nav` landmark with an ordered trail, the current page marked `aria-current="page"`, decorative separators (a chevron or your own) and an ellipsis for collapsed steps. Pagination is a `nav` landmark with previous and next links that keep a visible label, page links with `current` and `disabled` states, ellipses and three sizes; `getPaginationRange` computes a page window of stable length with boundary and sibling pages.

### Patch Changes

- 2d5b7db: Publish the bundle size of every component import, JS entry point and CSS file in the README, and on each component's page

## 0.13.0

### Minor Changes

- 941556c: Public contracts can be deprecated (ADR-020): components take `status: 'deprecated'` and a `deprecated` field, parts, props, data attributes and tokens take a `deprecated` field, and a renamed token keeps overrides of its old name working through a generated alias. `TokenDefinition` gains `deprecated`, `@getnothing/ui/tokens` exports the `Deprecation` type, and `registry/contract.json` records the public contract so CI refuses a breaking change without a `**Breaking:**` changeset

## 0.12.2

### Patch Changes

- 0e7f199: Card's stories fit a 320 px viewport at 200 % and 400 % zoom.

## 0.12.1

### Patch Changes

- cb3b294: Stories fit a 320 px viewport, assert Dialog's full-screen layout under 40rem, and tag the stories that fail at zoom levels for known bugs (UIL-136 to UIL-139).

## 0.12.0

### Minor Changes

- 00a5c1a: Add Card: a surface for the content and actions about one subject, with server-safe parts (Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter) that all take `asChild`, three variants (outline, elevated, filled) and three sizes. `CardLink` makes the whole card clickable with one stretched link: no interactive element nested in a link, a short accessible name, the focus ring drawn around the card and other actions kept as their own targets.

## 0.11.4

### Patch Changes

- dadd26e: The site, registry, `llms.txt` and Storybook links move to `https://ui.getnothing.dev/`; the `homepage` and the `nothing-ui` skill follow.

## 0.11.3

### Patch Changes

- a3640ae: Fix the documented examples that did not compile (missing icon and `useState` imports, undeclared state, an undefined `Toolbar`) and type-check every example in `check-types` and the registry build

## 0.11.2

### Patch Changes

- 0331e63: Focus traps, layers, scroll lock and hidden siblings are shared by every copy of the library on a page, so two copies no longer fight over focus

## 0.11.1

### Patch Changes

- fa244a1: DialogBody takes focus while its content overflows, so it can be scrolled with the keyboard

## 0.11.0

### Minor Changes

- f4b66c0: Add Dialog: a modal window with its headless primitive (DialogPrimitive). Focus is trapped and restored, the page is hidden from assistive technology, inert and scroll-locked; Escape and a backdrop click close it (both preventable); nested dialogs stack. Sizes sm to full, full screen under 40rem.

## 0.10.1

### Patch Changes

- 94075e3: The package now ships its `src/` folder next to `dist/`, so source installs, Storybook and the registry read the exact code that was released. The repository is standalone: the runtime package sits at the root of `getnothing/ui`, icons are the separate `@getnothing/icons` package, and development happens in `getnothing/monorepo`.

## 0.10.0

### Minor Changes

- 3067760: New component: **Popover** — `Popover`, `PopoverTrigger`, `PopoverAnchor`, `PopoverContent`, `PopoverClose` and `PopoverArrow`. A `role="dialog"` panel anchored to its trigger (`aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`): focus moves in on open and returns on close, Escape, outside clicks and focus leaving dismiss it, and clicking the trigger again closes it. `modal` traps focus, hides the rest of the page from assistive technology, blocks outside pointer events and locks scroll. Surface tokens, `--nt-shadow-popover`, `--nt-radius-surface`, `--nt-z-popover`, size capped by the available space, outlined arrow, enter / exit animations on the motion tokens. Headless parts ship as `PopoverPrimitive` (`Root`, `Trigger`, `Anchor`, `Portal`, `Content`, `Close`, `Arrow`). Fixes `PopperArrow` on the `top` side, which was drawn over the content instead of below it.

## 0.9.0

### Minor Changes

- d380c42: New component: **Tooltip** — `<Tooltip content="Save">{trigger}</Tooltip>` plus the compound `TooltipProvider`, `TooltipRoot`, `TooltipTrigger`, `TooltipContent` and `TooltipArrow`. Opens on hover after a delay (600 ms, shared and skipped across tooltips by the provider) and immediately on keyboard focus, never from touch; closes on Escape, blur, click and pointer leave, with a grace area so the pointer can move onto the content. `role="tooltip"`, `aria-describedby` on the trigger only while open, `aria-label` override, collision-aware placement, enter / exit animations from `data-state` and `data-side` on the motion tokens, `--nt-z-tooltip`. Headless parts ship as `TooltipPrimitive` (`Provider`, `Root`, `Trigger`, `Portal`, `Content`, `Arrow`). Fixes `PopperArrow` on the `top` side, which was drawn over the content instead of below it.

## 0.8.0

### Minor Changes

- 087d764: New component: **Tabs** — `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` with underline, pills and enclosed variants, two sizes and an active indicator that slides with the motion tokens (and jumps under reduced motion). Horizontal or vertical, RTL-aware, automatic or manual activation, controlled or uncontrolled, disabled tabs skipped by the roving tab stop; the server render outputs the selected panel. The headless parts ship as `TabsPrimitive` (`Root`, `List`, `Trigger`, `Content`) from `@getnothing/ui/primitives`.

## 0.7.0

### Minor Changes

- New component: **Switch** — an on / off `role="switch"` control in `sm` and `md` sizes, toggled with Space or Enter, whose thumb slides with the motion tokens (instantly under reduced motion, mirrored in right-to-left layouts). It shares Checkbox's hidden-input form support (`name` / `value` in `FormData`, `required` validation, form reset) and integrates with `Field`. The headless `Switch` / `SwitchThumb` primitives are exported from `@getnothing/ui/primitives`.

## 0.6.0

### Minor Changes

- New component: **Checkbox** — checked, unchecked and indeterminate states (`aria-checked="mixed"`), Space to toggle (Enter does nothing, per the APG), and full native form support through a hidden mirrored input: `name` / `value` in `FormData`, `required` validation that focuses the visible checkbox, and form reset. Integrates with `Field` (label click toggles, description and error wired). The headless `Checkbox` / `CheckboxIndicator` primitives and the `BubbleInput` helper are exported from `@getnothing/ui/primitives`.

## 0.5.0

### Minor Changes

- New component: **Input** — a native single-line input with `sm` / `md` / `lg` sizes, an `invalid` state, and `startSlot` / `endSlot` for icons, prefixes, units or buttons inside one focus ring. Ships with **Field** (`Field`, `FieldLabel`, `FieldDescription`, `FieldError`), which wires the control's `id`, `aria-describedby`, `aria-invalid`, `required` and `disabled` and announces late errors politely, and a standalone **Label**.

## 0.4.1

### Patch Changes

- The project is now **nothing ui**. The package `@theobiet/nameless-ui` becomes `@getnothing/ui`, and the CSS prefix `nl` becomes `nt`: classes `.nt-*`, custom properties `--nt-*`, attributes `data-nt-theme`, `data-nt-mode`, `data-nt-scope` and the cascade layer `@layer nothing`. To migrate, replace the package name in imports and `nl-` with `nt-` in custom CSS. The repository moved to `getnothing/ui`, and the site to https://getnothing.github.io/ui/ (https://getnothing.dev once its DNS is configured).

## 0.4.0

### Minor Changes

- 694a968: Add **Separator**: a horizontal or vertical line, decorative by default (`role="none"`) or exposed as `role="separator"`, with an optional visible centred `label`. Also exports the headless `Separator` from `@getnothing/ui/primitives`.

## 0.3.0

### Minor Changes

- 88832db: Add **Badge**: a server-safe, non-interactive pill for statuses, counts and categories. Solid, soft and outline variants, six tones, two sizes, an optional decorative `dot` and `asChild`.

## 0.2.0

### Minor Changes

- f5afca4: Add **IconButton**: a square Button for a single icon, with the same variants, tones, sizes and loading state. The accessible name is required by the types (`aria-label`, or `aria-labelledby`).

## 0.1.0

### Minor Changes

- ebb7bed: First public component: **Button** — solid, soft, outline, ghost and link variants; primary, neutral and danger tones; three sizes; loading state that keeps focus, width and accessible name; `focusableWhenDisabled`; decorative `startIcon` / `endIcon`; `asChild` for links. Ships with the foundations it builds on: three-tier design tokens, Neutral / Neo Brutalist / Editorial themes (light and dark), the Tailwind v4 bridge, the headless primitives at `@getnothing/ui/primitives` and 1,512 icons in six styles at `@getnothing/ui/icons`.
