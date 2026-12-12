<div align="center">
  <img src=".github/logo.svg" width="96" alt="nothing ui" />
  <h1>nothing ui</h1>
  <p><strong>Accessible React components whose whole look lives in one CSS file.</strong></p>
  <p>Headless primitives, styled components and themes made of plain CSS custom properties.<br />Change a dozen values in <code>:root</code> and every button, dialog and menu follows.</p>
  <p><a href="https://ui.getnothing.dev/">Website</a> · <a href="https://ui.getnothing.dev/getting-started/">Docs</a> · <a href="https://ui.getnothing.dev/storybook/">Storybook</a> · <a href="https://ui.getnothing.dev/changelog/">Changelog</a> · <a href="docs/ROADMAP.md">Roadmap</a></p>

[![Release](https://img.shields.io/github/v/release/getnothing/ui?color=0e5a85)](https://github.com/getnothing/ui/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-44474a)](LICENSE)
[![CI](https://github.com/getnothing/ui/actions/workflows/ci.yml/badge.svg)](https://github.com/getnothing/ui/actions/workflows/ci.yml)
[![Built by AI](https://img.shields.io/badge/built%20by-AI%20agents-8ccfe8)](#-built-by-ai)

</div>

<p align="center"><img src=".github/assets/hero.webp" width="860" alt="The same confirmation dialog six times: neutral, neo-brutalist and editorial themes, each in light and dark" /></p>

> [!NOTE]
> Early development: 0.x, APIs may change between minor versions. Releases and their notes are on the
> [releases page](https://github.com/getnothing/ui/releases). Part of [getnothing](https://github.com/getnothing), a set
> of open-source libraries for shipping products fast.

## 📖 Table of Contents

- [✨ What it is](#-what-it-is)
- [🖼️ A look inside](#%EF%B8%8F-a-look-inside)
- [⚙️ How it works](#%EF%B8%8F-how-it-works)
- [💾 Install](#-install)
- [🚀 Usage](#-usage)
- [🎨 Themes](#-themes)
- [📦 Size](#-size)
- [🧠 For agents and tools](#-for-agents-and-tools)
- [🛠️ Build from source](#%EF%B8%8F-build-from-source)
- [📂 Project layout](#-project-layout)
- [🤖 Built by AI](#-built-by-ai)
- [🤝 Contributing](#-contributing)
- [📄 License](#-license)
- [⭐ Star History](#-star-history)

## ✨ What it is

nothing ui is an open-source design system for React 19. It ships as one package with three layers you can stop at:

- **Primitives.** Headless, accessible building blocks (focus scope, dismissable layer, roving focus, popper, portal,
  presence…) that follow the WAI-ARIA Authoring Practices and carry no styles.
- **Components.** Styled components built on those primitives, in plain CSS inside cascade layers. Variants and states
  are data attributes (`data-variant`, `data-state`), so any styling tool can target them.
- **Tokens and themes.** CSS custom properties in three tiers, a few dozen of them foundation knobs. A theme is one CSS
  file that re-declares some of them; light and dark come from `light-dark()` in the same declaration.

No CSS-in-JS, no theme provider, no build step on your side. Unlayered CSS, including Tailwind utilities, always wins
over the library without `!important`.

What it stands for:

- **Primitive first.** Every component is a thin styled shell over a headless primitive. Keep the behaviour and drop
  the styles whenever a design calls for it, or copy a component's source into your project with the CLI.
- **AI first.** Each component has a metadata file from which the docs, the registry, `llms.txt` and an MCP server are
  generated. Agents read the same source of truth as people.
- **Your identity, not ours.** The default theme is deliberately plain: colours, type, radius, density and motion are
  a handful of foundation tokens, and everything else derives from them.

## 🖼️ A look inside

<table>
  <tr>
    <td width="50%"><img src=".github/assets/buttons.webp" alt="Button variants and tones in three themes, light and dark" /><br /><sub><b>Button</b>: five variants and three tones, the same markup in every theme.</sub></td>
    <td width="50%"><img src=".github/assets/popover.webp" alt="A dimensions popover with two inputs in three themes, light and dark" /><br /><sub><b>Popover</b>: positioned, dismissable and focus-managed, with an arrow that follows the side.</sub></td>
  </tr>
</table>

Every component has a page with live examples, props and keyboard support on [the website](https://ui.getnothing.dev/components/button/); every state and theme is in the [Storybook](https://ui.getnothing.dev/storybook/).

## ⚙️ How it works

```text
@getnothing/ui/primitives   behaviour, focus, keyboard, ARIA      no styles
        ↓
@getnothing/ui              styled components                    nt-* classes, data-* states
        ↓
styles.css                  @layer nothing.tokens, nothing.components
        ↓
themes/<name>.css           re-declares foundation tokens         [data-nt-theme="<name>"]
```

Foundation tokens (colours, font, radius, density, motion) feed semantic tokens through `calc()` and `color-mix()`;
components only read semantic and component tokens. Each component's `*.meta.ts` is validated against its code at
build time and generates the registry, `llms.txt` and the MCP server's data. The only third-party runtime dependency is
`@floating-ui/dom`, behind the library's own `Popper` primitive. Read [ARCHITECTURE.md](docs/ARCHITECTURE.md) for the
layering and [DECISIONS.md](docs/DECISIONS.md) for why it is built this way.

## 💾 Install

```sh
pnpm add @getnothing/ui
```

Until the package is on the npm registry, install the tarball attached to the latest
[GitHub Release](https://github.com/getnothing/ui/releases/latest): each release notes the exact command.

## 🚀 Usage

Import the stylesheet once, at the root of your app:

```tsx
import '@getnothing/ui/styles.css';
import { Button } from '@getnothing/ui';

export function Save() {
  return <Button>Save changes</Button>;
}
```

The headless primitives live at `@getnothing/ui/primitives`. Your identity is one `:root` block; each colour is a light
and dark pair:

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

Hover states, soft backgrounds, borders, the type scale, spacing and shadows derive from these. Mode follows the
system; force it with `data-nt-mode="light"` or `"dark"` on any element.

With Tailwind v4, import the bridge **after** Tailwind and instead of `styles.css`:

```css
@import 'tailwindcss';
@import '@getnothing/ui/tailwind.css';
```

It loads the library inside Tailwind's `components` layer and exposes the tokens as utilities: `bg-nt-primary`,
`text-nt-primary-foreground`, `rounded-nt-md`, `shadow-nt-lg`. Icons come from
[`@getnothing/icons`](https://github.com/getnothing/icons).

## 🎨 Themes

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

Every theme passes a WCAG contrast test in light and dark mode in CI.

## 📦 Size

What each import adds to your bundle, minified then gzipped, with `react` and `react-dom` left out (they are peers) and
`@floating-ui/dom` counted (Tooltip and Popover position with it). A component import keeps only the code it renders:
CI checks that importing Button leaves Dialog out, and fails when an entry point grows past its budget in
[`size-budget.json`](size-budget.json). Component stylesheets ship inside `styles.css` today; their column shows their
share of it. Each component's page on the site repeats its numbers, and the full report, brotli included, is at
[`size.json`](https://ui.getnothing.dev/size.json).

<!-- size:start — generated by `pnpm --filter @getnothing/ui size --readme` -->

| Import                                                                 | JS (min + gzip) | CSS (min + gzip) |
| ---------------------------------------------------------------------- | --------------: | ---------------: |
| [accordion](https://ui.getnothing.dev/components/accordion/)           |          3.1 kB |           1.2 kB |
| [avatar](https://ui.getnothing.dev/components/avatar/)                 |          2.3 kB |           1.2 kB |
| [badge](https://ui.getnothing.dev/components/badge/)                   |          0.8 kB |           0.8 kB |
| [breadcrumb](https://ui.getnothing.dev/components/breadcrumb/)         |          1.4 kB |           0.8 kB |
| [button](https://ui.getnothing.dev/components/button/)                 |          2.5 kB |           1.3 kB |
| [card](https://ui.getnothing.dev/components/card/)                     |          0.8 kB |           1.0 kB |
| [checkbox](https://ui.getnothing.dev/components/checkbox/)             |          2.7 kB |           1.0 kB |
| [dialog](https://ui.getnothing.dev/components/dialog/)                 |          5.8 kB |           1.1 kB |
| [empty-state](https://ui.getnothing.dev/components/empty-state/)       |          0.9 kB |           0.7 kB |
| [field](https://ui.getnothing.dev/components/field/)                   |          2.7 kB |           0.4 kB |
| [heading](https://ui.getnothing.dev/components/heading/)               |          0.9 kB |           0.5 kB |
| [icon-button](https://ui.getnothing.dev/components/icon-button/)       |          2.6 kB |           0.2 kB |
| [input](https://ui.getnothing.dev/components/input/)                   |          1.1 kB |           0.9 kB |
| [link](https://ui.getnothing.dev/components/link/)                     |          1.3 kB |           0.6 kB |
| [meter](https://ui.getnothing.dev/components/meter/)                   |          1.6 kB |           1.0 kB |
| [pagination](https://ui.getnothing.dev/components/pagination/)         |          1.7 kB |           1.0 kB |
| [popover](https://ui.getnothing.dev/components/popover/)               |         13.9 kB |           0.8 kB |
| [progress](https://ui.getnothing.dev/components/progress/)             |          0.5 kB |           0.6 kB |
| [separator](https://ui.getnothing.dev/components/separator/)           |          1.0 kB |           0.5 kB |
| [skeleton](https://ui.getnothing.dev/components/skeleton/)             |          0.8 kB |           0.6 kB |
| [spinner](https://ui.getnothing.dev/components/spinner/)               |          1.1 kB |           0.5 kB |
| [streaming-text](https://ui.getnothing.dev/components/streaming-text/) |          1.7 kB |           0.4 kB |
| [switch](https://ui.getnothing.dev/components/switch/)                 |          2.5 kB |           1.0 kB |
| [tabs](https://ui.getnothing.dev/components/tabs/)                     |          3.7 kB |           1.5 kB |
| [text](https://ui.getnothing.dev/components/text/)                     |          0.9 kB |           0.5 kB |
| [textarea](https://ui.getnothing.dev/components/textarea/)             |          3.5 kB |           1.0 kB |
| [tooltip](https://ui.getnothing.dev/components/tooltip/)               |         13.5 kB |           0.7 kB |
| `@getnothing/ui` (every export)                                        |         32.8 kB |                — |
| `@getnothing/ui/primitives` (every export)                             |         24.6 kB |                — |
| `@getnothing/ui/tokens` (every export)                                 |          6.8 kB |                — |
| `@getnothing/ui/styles.css`                                            |               — |          14.5 kB |
| `@getnothing/ui/tailwind.css`                                          |               — |          15.3 kB |
| `@getnothing/ui/tokens.css`                                            |               — |           2.1 kB |
| `@getnothing/ui/themes/editorial.css`                                  |               — |           1.1 kB |
| `@getnothing/ui/themes/neo-brutalist.css`                              |               — |           1.1 kB |
| `@getnothing/ui/themes/neutral.css`                                    |               — |           0.6 kB |
| `@getnothing/ui/themes/site.css`                                       |               — |           1.0 kB |

<!-- size:end -->

## 🧠 For agents and tools

Every component's metadata is validated against its code and published as a registry:
[`r/index.json`](https://ui.getnothing.dev/r/index.json), one `r/<slug>.json` per component (metadata, sources,
dependencies), tokens, themes and icons, plus [`llms.txt`](https://ui.getnothing.dev/llms.txt) and
[`llms-full.txt`](https://ui.getnothing.dev/llms-full.txt). The [`nothing` CLI](https://github.com/getnothing/cli)
installs components as source from it, and the [MCP server](https://github.com/getnothing/mcp) serves it to coding
agents. An installable agent skill lives in [`skills/nothing-ui`](skills/nothing-ui/SKILL.md).

## 🛠️ Build from source

This repository is the `packages/ui` submodule of [getnothing/monorepo](https://github.com/getnothing/monorepo); work
from the monorepo root (Node 26, pnpm 12). Changes hot-reload in [Storybook](https://github.com/getnothing/storybook).

```sh
git clone https://github.com/getnothing/monorepo.git getnothing && cd getnothing
git submodule update --init packages/config packages/icons packages/ui apps/storybook
pnpm install
pnpm --filter @getnothing/ui build
pnpm --filter @getnothing/ui test
pnpm --filter @getnothing/storybook dev
```

## 📂 Project layout

```text
ui/
├── src/
│   ├── utils/          cx, composeRefs, useControllableState…
│   ├── primitives/     headless primitives (slot, focus-scope, dismissable-layer, popper, tabs, tooltip, dialog…)
│   ├── components/     styled components: <name>.tsx, .css, .meta.ts, .test.tsx, .stories.tsx
│   ├── tokens/         token definitions and generated tokens.css / tokens.json
│   └── themes/         theme definitions and generated CSS / JSON
├── registry/           registry, llms.txt and metadata validation (`pnpm registry`)
├── scripts/            token, theme and stylesheet generation
├── skills/             agent skill
└── docs/               architecture, decisions, roadmap, progress, design direction
```

## 🤖 Built by AI

nothing ui is written by AI coding agents. An orchestrator ([Claude Code](https://claude.com/claude-code)) splits the
work into tasks, gives each to an agent on its own branch, and merges the pull request once CI and an agent code review
pass. The icon set is built by a [Codex](https://openai.com/codex) agent, sole writer of
[getnothing/icons](https://github.com/getnothing/icons). The maintainer decides what gets built and reviews the work.
Humans and agents follow the same rules: [AGENTS.md](AGENTS.md).

## 🤝 Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md) first: commits
follow [gitmoji](https://gitmoji.dev) (`✨ add the thing`), one logical change per pull request, tests included. The
plan is in [ROADMAP.md](docs/ROADMAP.md), the current state in [PROGRESS.md](docs/PROGRESS.md).

## 📄 License

[MIT](LICENSE)

## ⭐ Star History

[![Star History Chart](https://api.star-history.com/svg?repos=getnothing/ui&type=Date)](https://star-history.com/#getnothing/ui&Date)
