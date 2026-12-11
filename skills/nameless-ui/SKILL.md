---
name: nameless-ui
description: Build React 19 interfaces with Nameless UI, an accessible, themeable component library. Use whenever a task adds or changes UI in a project that depends on @theobiet/nameless-ui (or is asked to), before writing any button, dialog, select, tabs, tooltip, form control or theme by hand.
---

# Nameless UI

Nameless UI is an open-source React 19 design system: headless primitives plus styled components, themed with plain CSS
custom properties in cascade layers. No CSS-in-JS, no Tailwind dependency.

## When to use it

- Any UI in a project that already depends on `@theobiet/nameless-ui`, or when the user asks for it.
- Before building a control by hand: check the component list first. Accessibility (keyboard, focus, ARIA) is already
  done in the library.

## Never re-create what exists

Do not write your own Button, IconButton, Badge, Separator, Input, Field, Checkbox, Switch, Select, Tabs, Tooltip,
Popover or Dialog. Look up the component list, then use or compose it. If something is missing, build it from the
headless primitives (`@theobiet/nameless-ui/primitives`: Slot, Portal, Presence, FocusScope, DismissableLayer,
RovingFocusGroup, Popper) rather than from scratch.

The authoritative list is generated from the code: fetch `llms.txt` (index) or `llms-full.txt` (props, keyboard,
examples, theming in one file), or `r/<slug>.json` for one component.
Base URL: https://theobiet.github.io/nameless-ui/

## Install

Until the package is on npm, install the tarball attached to the latest GitHub Release
(https://github.com/TheoBIET/nameless-ui/releases):

```sh
pnpm add https://github.com/TheoBIET/nameless-ui/releases/download/v<version>/theobiet-nameless-ui-<version>.tgz
```

Then import the stylesheet once at the app root and use the components:

```tsx
import '@theobiet/nameless-ui/styles.css';
import { Button } from '@theobiet/nameless-ui';
```

Tailwind v4 projects can also `@import '@theobiet/nameless-ui/tailwind.css'` for `bg-nl-primary`-style utilities.

## Conventions you must follow

- Components are flat named exports with native props and a `ref` prop (React 19, no `forwardRef`).
- Variants are props (`variant`, `tone`, `size`); state is exposed as data attributes (`data-state`, `data-disabled`).
- Controlled or uncontrolled: `value` / `defaultValue` / `onValueChange`, `open` / `defaultOpen` / `onOpenChange`.
- `asChild` renders your own element (for example a router link) with the component's styles and behaviour.
- Icon-only buttons need an accessible name: use `IconButton` with a label.
- Never remove focus outlines; never hard-code colours in component styles, use tokens.

## Theme in one CSS file

All tokens are `--nl-*` custom properties. Override the foundation tokens, nothing else:

```css
:root {
  --nl-primary: #4f46e5;
  --nl-radius: 0.5rem;
  --nl-density: 1;
}
```

- Built-in themes are scoped by attribute: `<html data-nl-theme="editorial">` (neutral is the default; also
  `neo-brutalist`, `site`). Themes nest.
- Mode: follows `color-scheme`; force it with `data-nl-mode="light|dark"` on any element.
- Scoped overrides: put `data-nl-scope` on the element whose foundation tokens you change.
- Per-component tweaks use component tokens (`--nl-button-height`, listed per component) set on the element or a class.
- Unlayered CSS and Tailwind utilities win over library styles without `!important`.

## CLI and MCP (coming soon)

Not built yet; do not rely on them, use the registry JSON and `llms-full.txt` instead.

- `npx @theobiet/nameless-ui-cli add <slug>`: copy a component and its primitives into the project as source.
- `nameless mcp`: MCP server to search components and read their props and examples.

## References

- Full reference for agents: https://theobiet.github.io/nameless-ui/llms-full.txt
- Registry index: https://theobiet.github.io/nameless-ui/r/index.json
- Live examples: https://theobiet.github.io/nameless-ui/storybook/
