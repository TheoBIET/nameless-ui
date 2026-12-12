# Architecture

Nothing UI is one repository and one published package, `@getnothing/ui`, inside the
[getnothing](https://github.com/getnothing) ecosystem. Every getnothing project is its own repository, versioned and
released on its own, and [getnothing/monorepo](https://github.com/getnothing/monorepo) brings them together as git
submodules for development (ADR-017).

| Repository                         | Package                                       | Role for nothing ui                                                                |
| ---------------------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------- |
| `getnothing/ui` (this one)         | `@getnothing/ui`                              | Runtime: styled components, headless primitives, tokens, themes; plus the registry |
| `getnothing/icons`                 | `@getnothing/icons`                           | Icons used by stories and recommended to users (owned by the Codex icon agent)     |
| `getnothing/storybook`             | private                                       | Storybook: renders this repository's stories, runs them as browser tests           |
| `getnothing/config`                | `@getnothing/typescript`, `/oxlint`, `/oxfmt` | Tooling presets and the reusable CI, release and Pages workflows                   |
| `getnothing/cli`, `getnothing/mcp` | `@getnothing/cli`, `@getnothing/mcp`          | Consume the registry: source installs and agent access                             |
| `getnothing/website`               | private                                       | Documentation site at ui.getnothing.dev                                            |

## Repository layout

```text
ui/
├── src/
│   ├── utils/         cx, composeRefs, composeEventHandlers, useControllableState, announce…
│   ├── primitives/    headless, unstyled, accessible building blocks
│   ├── components/    styled components, one folder each
│   ├── tokens/        token source (TS) → generated tokens.css / tokens.json
│   ├── themes/        theme source (TS) → generated <theme>.css / <theme>.json
│   ├── styles/        base styles
│   └── styles.css     generated: layer order + every stylesheet
├── registry/          metadata validation, registry JSON and llms files (not published; output on Pages)
├── scripts/           generate.ts (tokens, chart colours, themes, styles.css), copy-assets.ts
├── docs/              architecture, decisions, roadmap, progress, known issues, design direction
├── skills/            installable agent skill
└── AGENTS.md          conventions for humans and agents
```

The published package ships `dist/` (compiled JavaScript, declarations, CSS) and `src/` (so source installs, Storybook
and the registry can read the code that was released).

## Layering

```mermaid
graph TD
  tokens[tokens<br/>foundation → semantic] --> components
  themes[themes<br/>override foundation + semantic] --> components
  utils --> primitives
  primitives[primitives<br/>headless, a11y, behaviour] --> components[components<br/>styled, data-attribute variants]
  floating["@floating-ui/dom"] --> popper[primitives/popper]
  popper --> primitives
  icons --> components
  components --> registry[registry metadata]
  registry --> cli[CLI]
  registry --> mcp[MCP server]
  registry --> site[site + llms.txt]
  components --> storybook
  components --> site
```

Rules:

- **utils** never import React components. **primitives** never import CSS or tokens. **components** compose
  primitives and own their CSS. Nothing in the runtime imports the registry, the CLI or the site.
- Static icons never import animated icons; `@getnothing/ui/icons` must stay free of animation code.
- The only third-party runtime dependency is `@floating-ui/dom`, wrapped by `primitives/popper` so it can be replaced.

## Primitive dependency graph (first slice)

```mermaid
graph LR
  Slot --> Primitive
  Primitive --> VisuallyHidden
  Primitive --> Portal
  Presence
  FocusScope
  DismissableLayer
  RovingFocusGroup --> Collection
  Popper --> FloatingUI["@floating-ui/dom"]

  Button --> Slot
  IconButton --> Button
  Badge --> Slot
  Separator --> Primitive
  Input --> Field
  Checkbox --> Field
  Switch --> Field
  Tabs --> RovingFocusGroup
  Tabs --> Presence
  Collapsible --> Presence
  Accordion --> Collapsible & Collection
  Tooltip --> Popper & Portal & Presence & DismissableLayer
  Popover --> Popper & Portal & Presence & DismissableLayer & FocusScope
  Dialog --> Portal & Presence & DismissableLayer & FocusScope & ScrollLock
  Select --> Popper & Portal & DismissableLayer & FocusScope & Collection & Field
```

## Styling model

- Plain CSS, no CSS-in-JS, no build step for consumers. Every rule lives in a cascade layer:

  ```css
  @layer nothing.reset, nothing.tokens, nothing.theme, nothing.base, nothing.components;
  ```

  Unlayered CSS — user overrides, Tailwind utilities — always wins without `!important`.

- Class names use the `nt-` prefix (`.nt-button`). Variants, sizes and states are **data attributes**
  (`data-variant`, `data-size`, `data-tone`, `data-state`, `data-disabled`, `data-side`…), so selectors stay flat and
  users can target them from any styling tool.
- Three token tiers, all CSS custom properties with the `--nt-` prefix:
  1. **Foundation** — a few dozen knobs (`--nt-primary`, `--nt-radius`, `--nt-density`, `--nt-font-scale`…).
  2. **Semantic** — derived with `calc()`, `color-mix()` and `light-dark()` (`--nt-surface-raised`, `--nt-border`,
     `--nt-text-muted`, `--nt-space-4`, `--nt-radius-md`, `--nt-shadow-md`, `--nt-duration-fast`…).
  3. **Component** — declared at the top of each component CSS file (`--nt-button-height`), defaulting to semantic
     tokens, overridable per instance through `style` or a class.
- Light and dark come from one definition per token with `light-dark()`. The mode follows `color-scheme`: system by
  default, forced with `data-nt-mode="light|dark"` on any element.
- Themes are scoped by attribute: `<html data-nt-theme="editorial">`. The Neutral theme is the `:root` default, so a
  project with no attribute still looks right.
- Semantic tokens are re-declared on `:root`, `[data-nt-theme]` and `[data-nt-scope]`: a custom property substitutes
  `var()` where it is declared, so foundation overrides only cascade into semantic tokens on those scopes. Override
  globally on `:root`, or put `data-nt-scope` on the element whose foundation tokens you change.
- Each theme file re-declares the full foundation set, so themes nest cleanly (`data-nt-theme="neutral"` inside
  another theme resets the subtree).
- Tailwind v4 bridge (`tailwind.css`) maps tokens into `@theme` so `bg-nt-primary`, `rounded-nt-md`, `text-nt-muted`
  work; the library itself never depends on Tailwind. The bridge imports the library inside Tailwind's `components`
  layer, so preflight (`base`) never overrides components and utilities always do.
- Generated files (`tokens.css`, `tokens.json`, `themes/*`, `tailwind.css`, `styles.css`) are committed so agents can
  read them; `pnpm --filter @getnothing/ui generate` rebuilds them and CI fails when they are stale.

## Build and exports

- The runtime is compiled by **TypeScript 7 (`tsc`) file by file**, no bundler: one ES module per source file keeps
  `"use client"` directives, tree-shaking and readable stack traces. Sources import with `.ts`/`.tsx` extensions and
  `rewriteRelativeImportExtensions` turns them into `.js`.
- CSS and JSON assets are copied as-is; generated files (tokens, themes) are produced before `tsc`.
- Subpath exports (planned): `.`, `./primitives`, `./icons`, `./animated-icons`, `./styles.css`, `./tokens.css`,
  `./tokens.json`, `./themes/*.css`, `./themes/*.json`, `./tailwind.css`.
- Client components carry `"use client"`; stateless ones (Badge, Separator, Button without hooks) stay server-safe.

## Source of truth for docs and agents

Each component folder holds a `*.meta.ts` file (description, props, examples, a11y notes, dependencies, tokens). The
registry package validates it against the component types and generates, from that single source:

- `r/index.json` and `r/<id>.json` items consumed by the CLI (`nothing add`) and the MCP server,
- the props tables and examples of the site,
- `llms.txt` and `llms-full.txt`.

Registry layout (`registry/dist/public`, served at the root of this repository's Pages site):

| Path                                                             | Content                                                                                    |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `r/index.json`                                                   | version, components (slug, name, category, status, since, description), themes, primitives |
| `r/<slug>.json`                                                  | `RegistryItem`: meta, source files (paths relative to `src`), registry and npm deps        |
| `r/primitive-<name>.json`, `r/util-<name>.json`                  | the same shape for the transitive closure (ids `primitive:<name>`, `util:<name>`)          |
| `r/tokens.json`, `r/themes/<name>.json` + `.css`, `r/icons.json` | design tokens, themes, compact icon index                                                  |
| `llms.txt`, `llms-full.txt`                                      | agent entry points; `llms-full.txt` has a size budget enforced by a test                   |

Dependencies are computed by walking relative imports, then cross-checked against `meta.dependencies`; the build fails
on any mismatch, missing meta, undocumented part or documented prop missing from the props type. The installable agent
skill lives in `skills/nothing-ui/SKILL.md`.

## Distribution

1. **Package** — `pnpm add @getnothing/ui`, import `@getnothing/ui/styles.css` once.
2. **Source** — `npx @getnothing/cli add dialog` copies the component and its primitives into the project,
   rewrites imports to the project's aliases and records file hashes in `nothing.json` to detect local edits on update.

## Releases

`@getnothing/ui` is versioned on its own with Changesets. During the 0.x phase one new public component is one minor
(`0.1.0` Button, `0.2.0` IconButton…); fixes are patches. GitHub Releases are the primary channel; npm publishing
switches on as soon as an `NPM_TOKEN` secret exists.

Release flow (the reusable `package-release.yml` of [getnothing/config](https://github.com/getnothing/config)):

1. A pull request records its changeset (`pnpm changeset packages/ui minor "…"` at the monorepo root).
2. On `main`, the **Version** job applies pending changesets in a standalone checkout and pushes
   `chore(release): version packages`.
3. The **Publish** job builds inside the monorepo, then tags `v<version>`, creates the GitHub Release from the
   changelog with the installable tarball, and publishes to npm when the token exists.
