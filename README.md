<div align="center">
  <h1>nothing</h1>
  <p><strong>Accessible React components whose whole look lives in one CSS file.</strong></p>
  <p>Headless primitives, styled components, 1,512 icons and themes made of plain CSS custom properties.<br />Change a dozen values in <code>:root</code> and every button, dialog and menu follows.</p>
  <p><a href="https://getnothing.github.io/ui/">Website</a> · <a href="https://getnothing.github.io/ui/storybook/">Storybook</a> · <a href="https://getnothing.github.io/ui/changelog/">Changelog</a> · <a href="docs/ROADMAP.md">Roadmap</a></p>

[![License: MIT](https://img.shields.io/badge/license-MIT-0e5a85)](LICENSE)
[![CI](https://github.com/getnothing/ui/actions/workflows/ci.yml/badge.svg)](https://github.com/getnothing/ui/actions/workflows/ci.yml)
[![Built by AI agents](https://img.shields.io/badge/built%20by-AI%20agents-585b5d)](#built-by-ai)

</div>

<!--
  TODO(orchestrator): hero capture of the home page Seam (the same panel wiped from one theme to another).
  Capture spec in docs/DESIGN.md, "Imagery and screenshots". Uncomment once docs/media/hero.webp exists.
<p align="center"><img src="docs/media/hero.webp" width="900" alt="The same settings panel, half in the Neutral theme and half in Neo Brutalist, split by a draggable line" /></p>
-->

> [!NOTE]
> Early development — 0.x, APIs may change. Part of [getnothing](https://github.com/getnothing), a set of open-source
> libraries for shipping products fast.

## What it is

Nothing UI is an open-source design system for React 19. It ships as one package with three layers you can stop at:

- **Primitives.** Headless, accessible building blocks (focus scope, dismissable layer, roving focus, popper, portal,
  presence…) that follow the WAI-ARIA Authoring Practices and carry no styles.
- **Components.** Styled components built on those primitives, in plain CSS inside cascade layers. Variants and states
  are data attributes (`data-variant`, `data-state`), so any styling tool can target them.
- **Tokens and themes.** 158 CSS custom properties in three tiers, 32 of them foundation knobs. A theme is one CSS
  file that re-declares a few of them; light and dark come from `light-dark()` in the same declaration.

No CSS-in-JS, no theme provider, no build step on your side. Unlayered CSS, including Tailwind utilities, always wins
over the library without `!important`.

## Why

- **Primitive first.** Every component is a thin styled shell over a headless primitive. Keep the behaviour and drop
  the styles whenever a design calls for it, or copy a component's source into your project with the CLI.
- **AI first.** Each component has a metadata file (description, props, examples, accessibility notes, tokens) from
  which the docs, the registry, `llms.txt` and an MCP server are generated. Agents read the same source of truth as
  people, and the generated token and theme files are committed so they can be read without running anything.
- **Your identity, not ours.** The default theme is deliberately plain. The library's job is to disappear under your
  brand: colours, type, radius, density and motion are a handful of foundation tokens, and everything else derives
  from them.

## Quick start

```sh
pnpm add @getnothing/ui
```

Until the package is on the npm registry, install the tarball attached to the latest
[GitHub Release](https://github.com/getnothing/ui/releases/latest) — each release notes the exact command.

Import the stylesheet once, at the root of your app:

```tsx
import '@getnothing/ui/styles.css';
import { Button } from '@getnothing/ui';

export function Save() {
  return <Button>Save changes</Button>;
}
```

The headless primitives live at `@getnothing/ui/primitives`.

### Theming

Your identity is one `:root` block. Each colour is a light and dark pair:

```css
:root {
  --nt-background: light-dark(#fbfaf7, #131416);
  --nt-foreground: light-dark(#1d1b18, #ecebe7);
  --nt-primary: light-dark(#0e5a85, #8ccfe8);
  --nt-primary-foreground: light-dark(#ffffff, #0b2532);
  --nt-font-family: 'Inter Variable', system-ui, sans-serif;
  --nt-radius: 0.75rem;
  --nt-density: 0.9;
  --nt-motion-scale: 0.8;
}
```

Hover states, soft backgrounds, borders, the type scale, spacing and shadows are derived from these with `calc()` and
`color-mix()`. Override any derived token directly when you need to. Mode follows the system; force it with
`data-nt-mode="light"` or `"dark"` on any element.

### Tailwind v4

Import the bridge **after** Tailwind, and instead of `styles.css`, not in addition to it:

```css
@import 'tailwindcss';
@import '@getnothing/ui/tailwind.css';
```

The bridge loads the library inside Tailwind's `components` layer (above preflight, below utilities) and exposes the
tokens as utilities: `bg-nt-primary`, `text-nt-primary-foreground`, `rounded-nt-md`, `shadow-nt-lg`.

## Themes

A theme is one CSS file, applied with an attribute on any element. Several themes can live on the same page.

```tsx
import '@getnothing/ui/themes/editorial.css';

<html data-nt-theme="editorial">…</html>;
```

| Theme           | Character                                                                              |
| --------------- | -------------------------------------------------------------------------------------- |
| `neutral`       | The default, applied on `:root`: sober ink on paper, system fonts, soft radius.        |
| `neo-brutalist` | Square corners, thick ink borders, hard offset shadows and a vermilion primary.        |
| `editorial`     | Serif type on warm paper, hairline borders, generous density and calm motion.          |
| `site`          | The theme of the official site: primer grey, graphite ink and a non-photo-blue accent. |

Every theme passes a WCAG contrast test in light and dark mode in CI. More are on the [roadmap](docs/ROADMAP.md).

## Icons

Icons are their own package, [`@getnothing/icons`](https://github.com/getnothing/icons): 1,512 icons, each in six
styles (`thin`, `light`, `regular`, `bold`, `fill`, `duotone`), drawn from [Phosphor](https://phosphoricons.com) and
normalised so every icon exists in every style. They are tree-shakable React components; `IconProvider` sets the
defaults for a subtree.

```tsx
import { GearIcon, IconProvider } from '@getnothing/icons';

<IconProvider variant="duotone" size={20}>
  <GearIcon title="Settings" />
</IconProvider>;
```

## For agents and tools

Every component's metadata is validated against its code and published as a registry:
[`r/index.json`](https://getnothing.github.io/ui/r/index.json), one `r/<slug>.json` per component (metadata, sources,
dependencies), tokens, themes and icons, plus [`llms.txt`](https://getnothing.github.io/ui/llms.txt) and
[`llms-full.txt`](https://getnothing.github.io/ui/llms-full.txt). The [`nothing` CLI](https://github.com/getnothing/cli)
installs components as source from it, and the [MCP server](https://github.com/getnothing/mcp) serves it to coding
agents. An installable agent skill lives in [`skills/nothing-ui`](skills/nothing-ui/SKILL.md).

## Repository layout

```text
ui/
├── src/
│   ├── utils/          cx, composeRefs, useControllableState…
│   ├── primitives/     headless primitives (slot, focus-scope, dismissable-layer, popper, tabs, tooltip…)
│   ├── components/     styled components: <name>.tsx, .css, .meta.ts, .test.tsx, .stories.tsx
│   ├── tokens/         token definitions and generated tokens.css / tokens.json
│   └── themes/         theme definitions and generated CSS / JSON
├── registry/           registry, llms.txt and metadata validation (`pnpm registry`)
├── scripts/            token, theme and stylesheet generation
├── skills/             agent skill
└── docs/               architecture, decisions, roadmap, progress, design direction
```

The only third-party runtime dependency is `@floating-ui/dom`, behind the library's own `Popper` primitive. Read
[ARCHITECTURE.md](docs/ARCHITECTURE.md) for the layering and [DECISIONS.md](docs/DECISIONS.md) for why it is built this
way.

## Develop

This repository is the `packages/ui` submodule of [getnothing/monorepo](https://github.com/getnothing/monorepo).
Clone the monorepo with the submodules you need, and changes here hot-reload in
[Storybook](https://github.com/getnothing/storybook):

```sh
git clone https://github.com/getnothing/monorepo.git getnothing && cd getnothing
git submodule update --init packages/config packages/icons packages/ui apps/storybook
pnpm install
pnpm --filter @getnothing/storybook dev
pnpm --filter @getnothing/ui test
```

## Built by AI

Nothing UI is developed by AI agents. An orchestrator ([Claude Code](https://claude.com/claude-code)) splits the work
into tasks, gives each one to an agent in its own git worktree and branch, and merges the pull request once CI and an
agent code review pass. The icon set is built by a [Codex](https://openai.com/codex) agent, sole writer of
[getnothing/icons](https://github.com/getnothing/icons). The maintainer decides what gets built and reviews each session's work as a whole. Humans and agents
follow the same rules: [AGENTS.md](AGENTS.md).

## Roadmap

Foundations, then the core components one release at a time (Button in 0.1.0 through Select in 0.12.0), then the CLI,
the site and Theme Builder, icons, and the AI tooling. The plan is in [docs/ROADMAP.md](docs/ROADMAP.md), the current
state in [docs/PROGRESS.md](docs/PROGRESS.md).

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md) first, then:

```sh
pnpm install
pnpm check   # format, lint, typecheck, tests, build
```

## License

[MIT](LICENSE) © Théo BIET. Third-party notices are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
