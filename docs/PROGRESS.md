# Progress

Short, dated entries. Newest first. The AVA board holds task-level state; this file is the narrative an agent reads to
pick up the thread.

## 2026-12-12

- Accordion (0.24.0) on two new headless primitives, `CollapsiblePrimitive` (APG Disclosure) and `AccordionPrimitive`
  (UIL-84). `single` (closable unless `collapsible={false}`) or `multiple`; each trigger is alone in a heading
  (`headingLevel`), arrows, Home and End move between triggers. Like `<details>`, closed content stays mounted, with
  `hidden="until-found"` where supported (set in an effect: React 19 writes `hidden` as a boolean); `beforematch` opens
  it synchronously and without animation, since the browser scrolls to the match right after. `unmountOnClose` opts out.
  The `region` (`single`) or `group` (`multiple`) role exists only while open: `until-found` hides the children, not the
  element, so closed items would list empty landmarks. Height animates with `grid-template-rows` `0fr` → `1fr`, no
  measuring; `data-instant` marks the first render and find-in-page. Feeds Reasoning (UIL-167), ToolCall (UIL-168) and
  Sidebar.

## 2026-12-11

- StreamingText (0.22.0, experimental), first component of the new `ai` category (UIL-166, scope in
  research/ai-interface-components.md): `text` grows, `streaming` sets `aria-busy` and an `aria-hidden` caret; never a
  live region. Plain paragraphs (`pre-wrap`, stable nodes) or `render(text, { streaming })` for an injected Markdown
  renderer. `onBlock` reports each completed paragraph, heading, list item or closed code fence (at any indentation, as in nested lists) once, in plain text
  (code as "Code block, N lines", `getCodeBlockLabel` to translate), only while streaming and at its end, never for
  history; a text that does not continue the previous one starts over. Caret: `overflow-anchor: none`, no blink under
  reduced motion, `CanvasText` in forced colors. `ai` joins `ComponentCategory`, the metadata check (which keeps `ai`
  components experimental), its own llms.txt section and its own docs sidebar group.
- EmptyState (0.21.0): icon tile, title, one line of text, up to two actions; `inline` (table, list, chart plot area)
  and `page` variants. `EmptyStateTitle` takes `level` (default 2) or `asChild` with a `<p>` out of the outline. No live
  region: the consumer announces an emptied result with `announce()`. Server-safe parts, no context. Feeds UIL-101's
  empty-state block and the charts package (UIL-147).
- Feed primitive (UIL-164): headless APG Feed as `FeedPrimitive` (`Root`, `Article`, `Label`, `Description`).
  `role="feed"` with `article`s carrying `aria-posinset` / `aria-setsize` (`-1` when unknown) and named and described
  by their parts; `busy` sets `aria-busy`; never a live region. Page Down / Page Up between articles (no wrap, the
  edge key keeps its default so the scroller can load more), Ctrl+End / Ctrl+Home to the tabbable just after / before
  the feed, all ignored during IME composition and in text fields. One roving tab stop (`tabStop="last"` follows the
  newest article for transcripts); a MutationObserver moves focus to the article, or its successor, when the focused
  node is removed. Built for the transcript (UIL-172) and the notification center (UIL-150).
- Chart colour tokens (UIL-178, ADR-022 §3): `--nt-chart-1…5` and `--nt-chart-sequential-1…5`, `light-dark()` pairs of
  `oklch()` literals that `scripts/generate.ts` writes for every theme with `chartPalette()` (exported from `./tokens`).
  Series 1 is `--nt-primary`, darkened or lightened only under 3:1; series 2 to 5 are picked greedily from a hue ×
  lightness × chroma grid for the largest colour-vision ΔE2000. `ThemeDefinition.chartHue` seeds a grey accent
  (Neutral: 255). Colour maths moved from `contrast.test.ts` to `src/tokens/color.ts`, which now parses `oklch()`;
  the gate adds 3:1 per series, ΔE2000 ≥ 9 per pair under Machado protan/deutan/tritan, the sequential ramp, and a
  sweep over every 5° of hue (worst pair ΔE 13.96 light, 16.23 dark).
- Meter (0.19.0, experimental): APG meter on a styled `div` (`role="meter"`, `aria-valuetext` from `getValueLabel`),
  `low` / `high` / `optimum` resolved like `<meter>` into `data-state` optimum, suboptimal or critical, each non-optimum
  state with its own icon shape. Optional stacked `segments` described in text by `MeterLegend`, a separate list so
  ContextMeter (UIL-170) can put it in a Popover. Server-safe, tabular numbers, no tween under reduced motion.
- Shared live announcer (UIL-162): `announce(message, { politeness, id })` speaks through two visually hidden regions,
  polite and assertive, mounted once per document (`<LiveAnnouncer />` mounts them up front) and skipped by
  `hideOthers`. Each region queues in order, one message per second at most (`configureAnnouncer`), replaces a queued
  message with the same id, clears then sets so a repeat is spoken again, and drops the same text within 500 ms.
  `Button` uses it: `loadingLabel` when `loading` starts on the focused button, its name when it ends. The AI
  components (UIL-161) build on it; the VoiceOver and NVDA run is recorded in the pull request.
- Progress, Spinner and Skeleton (0.14.0), all server-safe. Progress: linear `role="progressbar"`, determinate or
  indeterminate (no `value`), `getValueLabel` for `aria-valuetext`, `data-state` loading/complete/indeterminate, six
  tones, fills from the inline start. Spinner: `role="status"` with a visually hidden label (`null` = decorative).
  Skeleton: `aria-hidden` rect, text and circle shapes, or wraps the real content (inert) to take its exact box.
  Reduced motion: the indeterminate bar fades in place, the spinner turns slowly, the skeleton holds still.
- Textarea (0.14.0): same contract as Input (Field, invalid, disabled, read-only, sizes); `autoResize` between `rows`
  and `maxRows` with `field-sizing: content`, measured in script where unsupported; `showCount` with an accessible
  description and a polite announcement once typing pauses.
- Avatar and AvatarGroup (0.14.0): image loaded off-screen and shown once loaded, initials or an icon meanwhile
  (named after `alt`), optional fallback delay, six sizes, circle or square, a presence dot with one shape per status;
  the group overlaps avatars and counts the rest ("+N", named "N more"). Headless parts as `AvatarPrimitive`
  (Radix model; the first render is always `idle`, so SSR hydrates without a mismatch).
- Text, Heading and Link (0.14.0), server-safe typography on the type-scale tokens. Text: size, weight, tone,
  `truncate` and `lineClamp`, inheriting until set. Heading: `level` (the `<h1>`…`<h6>` in the outline) apart from
  `size` (the look). Link: underlined by default, `asChild` for router links, `external` opens a new tab with an
  `aria-hidden` icon and a hidden "(opens in a new tab)"; the icon never wraps alone onto a line.
- Breadcrumb and Pagination (0.14.0): server-safe navigation landmarks, link-agnostic through `asChild`.
  Breadcrumb marks the current page with `aria-current="page"`, hides its separators and reads its ellipsis; the
  collapse menu waits for Menu (UIL-80). Pagination has previous/next with visible labels, `current` and `disabled`
  links (no `href`, `aria-disabled`, out of the tab order), ellipses, three sizes, and `getPaginationRange` for a
  stable-length page window.
- Card (0.12.0): server-safe parts (`Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`,
  `CardFooter`), each with `asChild`; `outline`, `elevated` and `filled` variants, three sizes. `CardLink` makes the
  whole card clickable with one stretched link (no nested interactive elements, short link name), the focus ring drawn
  around the card and other actions lifted above the hit area.
- The site moved to @getnothing/docs: Getting started, Installation, Theming (the four themes live), Tokens (from
  `tokens.json`), Primitives, and one page per component generated from its `*.meta.ts` and stories; changelog,
  registry and Storybook at the same URLs. Found on the way: an overflowing `DialogBody` is now focusable (0.11.1), and
  focus and layer stacks are shared by every copy of the library on a page.
- Every getnothing README rewritten from the [getnothing/readme](https://github.com/getnothing/readme) template.
- [@getnothing/docs](https://github.com/getnothing/docs) 0.1.0: the generator for every getnothing Pages site, built
  on this library (ADR-019 supersedes the Next.js site of ADR-010).
- Dialog (0.11.0): modal by default, focus trap and restore, scroll lock, `aria-hidden` siblings, backdrop click and
  Escape (both preventable), nested dialogs, console error when untitled; sizes `sm`–`full`, full screen under 40rem.
- Repository split (ADR-017) followed up: the shared release workflow no longer formats changelogs in its dependency-free
  checkout, Pages builds run turbo from the monorepo root, and the icons build no longer races with its own tests.
- Released so far: Button 0.1.0 → Popover 0.10.0 (one minor per component), 0.10.1 for the standalone repository.
- Founding session: scope, stack, naming and process settled (see [DECISIONS.md](./DECISIONS.md) ADR-001 to ADR-014).
- Monorepo scaffolded and pushed to `getnothing/ui`.
- Foundation docs written: architecture, decisions, roadmap, components inventory, contributor and agent guides.
