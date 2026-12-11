# @theobiet/nameless-ui

## 0.4.0

### Minor Changes

- 694a968: Add **Separator**: a horizontal or vertical line, decorative by default (`role="none"`) or exposed as `role="separator"`, with an optional visible centred `label`. Also exports the headless `Separator` from `@theobiet/nameless-ui/primitives`.

## 0.3.0

### Minor Changes

- 88832db: Add **Badge**: a server-safe, non-interactive pill for statuses, counts and categories. Solid, soft and outline variants, six tones, two sizes, an optional decorative `dot` and `asChild`.

## 0.2.0

### Minor Changes

- f5afca4: Add **IconButton**: a square Button for a single icon, with the same variants, tones, sizes and loading state. The accessible name is required by the types (`aria-label`, or `aria-labelledby`).

## 0.1.0

### Minor Changes

- ebb7bed: First public component: **Button** — solid, soft, outline, ghost and link variants; primary, neutral and danger tones; three sizes; loading state that keeps focus, width and accessible name; `focusableWhenDisabled`; decorative `startIcon` / `endIcon`; `asChild` for links. Ships with the foundations it builds on: three-tier design tokens, Neutral / Neo Brutalist / Editorial themes (light and dark), the Tailwind v4 bridge, the headless primitives at `@theobiet/nameless-ui/primitives` and 1,512 icons in six styles at `@theobiet/nameless-ui/icons`.
