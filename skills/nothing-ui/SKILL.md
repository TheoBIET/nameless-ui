---
name: nothing-ui
description: Build React 19 interfaces with Nothing UI, an accessible, themeable component library. Use whenever a task adds or changes UI in a project that depends on @getnothing/ui (or is asked to), before writing any button, dialog, select, tabs, tooltip, form control or theme by hand.
---

# Nothing UI

Nothing UI is an open-source React 19 design system: headless primitives plus styled components, themed with plain CSS
custom properties in cascade layers. No CSS-in-JS, no Tailwind dependency.

## When to use it

- Any UI in a project that already depends on `@getnothing/ui`, or when the user asks for it.
- Before building a control by hand: check the component list first. Accessibility (keyboard, focus, ARIA) is already
  done in the library.

## Never re-create what exists

Do not write your own Button, IconButton, Badge, Separator, Input, Field, Checkbox, Switch, Select, Tabs, Tooltip,
Popover or Dialog. Look up the component list, then use or compose it. If something is missing, build it from the
headless primitives (`@getnothing/ui/primitives`: Slot, Portal, Presence, FocusScope, DismissableLayer,
RovingFocusGroup, Popper) rather than from scratch.

The authoritative list is generated from the code: fetch `llms.txt` (index) or `llms-full.txt` (props, keyboard,
examples, theming in one file), or `r/<slug>.json` for one component.
Base URL: https://getnothing.github.io/ui/

## Install

Until the package is on npm, install the tarball attached to the latest GitHub Release
(https://github.com/getnothing/ui/releases):

```sh
pnpm add https://github.com/getnothing/ui/releases/download/v<version>/getnothing-ui-<version>.tgz
```

Then import the stylesheet once at the app root and use the components:

```tsx
import '@getnothing/ui/styles.css';
import { Button } from '@getnothing/ui';
```

Tailwind v4 projects can also `@import '@getnothing/ui/tailwind.css'` for `bg-nt-primary`-style utilities.

## Conventions you must follow

- Components are flat named exports with native props and a `ref` prop (React 19, no `forwardRef`).
- Variants are props (`variant`, `tone`, `size`); state is exposed as data attributes (`data-state`, `data-disabled`).
- Controlled or uncontrolled: `value` / `defaultValue` / `onValueChange`, `open` / `defaultOpen` / `onOpenChange`.
- `asChild` renders your own element (for example a router link) with the component's styles and behaviour.
- Icon-only buttons need an accessible name: use `IconButton` with a label.
- Never remove focus outlines; never hard-code colours in component styles, use tokens.

## Theme in one CSS file

All tokens are `--nt-*` custom properties. Override the foundation tokens, nothing else:

```css
:root {
  --nt-primary: #4f46e5;
  --nt-radius: 0.5rem;
  --nt-density: 1;
}
```

- Built-in themes are scoped by attribute: `<html data-nt-theme="editorial">` (neutral is the default; also
  `neo-brutalist`, `site`). Themes nest.
- Mode: follows `color-scheme`; force it with `data-nt-mode="light|dark"` on any element.
- Scoped overrides: put `data-nt-scope` on the element whose foundation tokens you change.
- Per-component tweaks use component tokens (`--nt-button-height`, listed per component) set on the element or a class.
- Unlayered CSS and Tailwind utilities win over library styles without `!important`.

## CLI and MCP (coming soon)

Not built yet; do not rely on them, use the registry JSON and `llms-full.txt` instead.

- `npx @getnothing/cli add <slug>`: copy a component and its primitives into the project as source.
- `nothing mcp`: MCP server to search components and read their props and examples.

## References

- Full reference for agents: https://getnothing.github.io/ui/llms-full.txt
- Registry index: https://getnothing.github.io/ui/r/index.json
- Live examples: https://getnothing.github.io/ui/storybook/
