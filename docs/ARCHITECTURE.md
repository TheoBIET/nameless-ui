# Architecture

Nameless UI is a pnpm + Turborepo monorepo. It publishes **two npm packages** and deploys **one static site**
(docs + Storybook + registry JSON) to GitHub Pages.

| Published package           | What it contains                                                                                  |
| --------------------------- | ------------------------------------------------------------------------------------------------- |
| `@theobiet/nameless-ui`     | Runtime: styled components, headless primitives, tokens, themes, icons, animated icons (subpaths) |
| `@theobiet/nameless-ui-cli` | `nameless` binary: `init`, `add`, `theme`, `diff`, and the `mcp` server                           |

Everything else in the workspace is private.

## Workspace layout

```text
nameless-ui/
├── apps/
│   ├── site/              Next.js (App Router) static export → GitHub Pages root
│   └── storybook/         Storybook 11 (react-vite) → GitHub Pages /storybook/
├── packages/
│   ├── typescript/        shared tsconfig presets (private)
│   ├── nameless-ui/       the runtime package (published)
│   │   └── src/
│   │       ├── utils/         cx, composeRefs, composeEventHandlers, useControllableState…
│   │       ├── primitives/    headless, unstyled, accessible building blocks
│   │       ├── components/    styled components, one folder each
│   │       ├── tokens/        token source (TS) → generated tokens.css / tokens.json
│   │       ├── themes/        theme source (TS) → generated <theme>.css / <theme>.json
│   │       └── styles/        layer order, base styles, the aggregated styles.css
│   ├── icons/             static icon set (private, owned by the Codex icon agent)
│   ├── animated-icons/    animated icons (private, owned by the Codex icon agent)
│   ├── registry/          metadata schema + registry/llms generators (private)
│   └── cli/               @theobiet/nameless-ui-cli (published)
├── docs/                  architecture, decisions, roadmap, progress, known issues
├── skills/                installable agent skill(s)
└── AGENTS.md              conventions for humans and agents
```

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
- Static icons never import animated icons; `@theobiet/nameless-ui/icons` must stay free of animation code.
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
  Tooltip --> Popper & Portal & Presence & DismissableLayer
  Popover --> Popper & Portal & Presence & DismissableLayer & FocusScope
  Dialog --> Portal & Presence & DismissableLayer & FocusScope & ScrollLock
  Select --> Popper & Portal & DismissableLayer & FocusScope & Collection & Field
```

## Styling model

- Plain CSS, no CSS-in-JS, no build step for consumers. Every rule lives in a cascade layer:

  ```css
  @layer nameless.reset, nameless.tokens, nameless.theme, nameless.base, nameless.components;
  ```

  Unlayered CSS — user overrides, Tailwind utilities — always wins without `!important`.

- Class names use the `nl-` prefix (`.nl-button`). Variants, sizes and states are **data attributes**
  (`data-variant`, `data-size`, `data-tone`, `data-state`, `data-disabled`, `data-side`…), so selectors stay flat and
  users can target them from any styling tool.
- Three token tiers, all CSS custom properties with the `--nl-` prefix:
  1. **Foundation** — a few dozen knobs (`--nl-primary`, `--nl-radius`, `--nl-density`, `--nl-font-scale`…).
  2. **Semantic** — derived with `calc()`, `color-mix()` and `light-dark()` (`--nl-surface-raised`, `--nl-border`,
     `--nl-text-muted`, `--nl-space-4`, `--nl-radius-md`, `--nl-shadow-md`, `--nl-duration-fast`…).
  3. **Component** — declared at the top of each component CSS file (`--nl-button-height`), defaulting to semantic
     tokens, overridable per instance through `style` or a class.
- Light and dark come from one definition per token with `light-dark()`. The mode follows `color-scheme`: system by
  default, forced with `data-nl-mode="light|dark"` on any element.
- Themes are scoped by attribute: `<html data-nl-theme="editorial">`. The Neutral theme is the `:root` default, so a
  project with no attribute still looks right.
- Semantic tokens are re-declared on `:root`, `[data-nl-theme]` and `[data-nl-scope]`: a custom property substitutes
  `var()` where it is declared, so foundation overrides only cascade into semantic tokens on those scopes. Override
  globally on `:root`, or put `data-nl-scope` on the element whose foundation tokens you change.
- Each theme file re-declares the full foundation set, so themes nest cleanly (`data-nl-theme="neutral"` inside
  another theme resets the subtree).
- Tailwind v4 bridge (`tailwind.css`) maps tokens into `@theme` so `bg-nl-primary`, `rounded-nl-md`, `text-nl-muted`
  work; the library itself never depends on Tailwind. The bridge imports the library inside Tailwind's `components`
  layer, so preflight (`base`) never overrides components and utilities always do.
- Generated files (`tokens.css`, `tokens.json`, `themes/*`, `tailwind.css`, `styles.css`) are committed so agents can
  read them; `pnpm --filter @theobiet/nameless-ui generate` rebuilds them and CI fails when they are stale.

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

- `r/index.json` and `r/<id>.json` items consumed by the CLI (`nameless add`) and the MCP server,
- the props tables and examples of the site,
- `llms.txt` and `llms-full.txt`.

Registry layout (`packages/registry/dist/public`, served at the Pages root):

| Path                                                             | Content                                                                                                  |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `r/index.json`                                                   | version, components (slug, name, category, status, since, description), themes, primitives               |
| `r/<slug>.json`                                                  | `RegistryItem`: meta, source files (paths relative to `packages/nameless-ui/src`), registry and npm deps |
| `r/primitive-<name>.json`, `r/util-<name>.json`                  | the same shape for the transitive closure (ids `primitive:<name>`, `util:<name>`)                        |
| `r/tokens.json`, `r/themes/<name>.json` + `.css`, `r/icons.json` | design tokens, themes, compact icon index                                                                |
| `llms.txt`, `llms-full.txt`                                      | agent entry points; `llms-full.txt` has a size budget enforced by a test                                 |

Dependencies are computed by walking relative imports, then cross-checked against `meta.dependencies`; the build fails
on any mismatch, missing meta, undocumented part or documented prop missing from the props type. The installable agent
skill lives in `skills/nameless-ui/SKILL.md`.

## Distribution

1. **Package** — `pnpm add @theobiet/nameless-ui`, import `@theobiet/nameless-ui/styles.css` once.
2. **Source** — `npx @theobiet/nameless-ui-cli add dialog` copies the component and its primitives into the project,
   rewrites imports to the project's aliases and records file hashes in `nameless.json` to detect local edits on update.

## Releases

Changesets with **fixed** versioning: both packages always share one version. During the 0.x phase one new public
component is one minor (`0.1.0` Button, `0.2.0` IconButton…); fixes are patches. GitHub Releases are the primary
channel; npm publishing switches on as soon as an `NPM_TOKEN` secret exists.

Release flow: the organization does not let GitHub Actions open pull requests, so the version bump travels inside the
component pull request: before merging, `pnpm changeset version` is run on the branch and committed as
`chore(release): version packages`. On `main`, the Release workflow finds no pending changeset and runs
`scripts/release.ts`, which tags `v<version>`, creates the GitHub Release from the changelog and attaches the
installable tarball.
