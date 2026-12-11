# Roadmap

Phases can overlap when their dependencies allow. The task board in AVA Code tracks the live state; this file is the
plan.

## Phase 0 — Foundations

Monorepo and tooling · architecture and decision docs · CI/CD, Changesets, GitHub Pages · design tokens and the
Tailwind v4 bridge · the site's visual direction and README identity.

## Phase 1 — Core UI

Primitives foundation (Slot, Primitive, VisuallyHidden, Portal, Presence, FocusScope, DismissableLayer, ScrollLock,
RovingFocusGroup, Collection, Popper) · themes Neutral, Neo Brutalist, Editorial (light + dark) · Storybook with theme,
mode, density and icon-style switchers.

Public components and their release:

| Version | Component                    |
| ------- | ---------------------------- |
| 0.1.0   | Button                       |
| 0.2.0   | IconButton                   |
| 0.3.0   | Badge                        |
| 0.4.0   | Separator                    |
| 0.5.0   | Input (with Label and Field) |
| 0.6.0   | Checkbox                     |
| 0.7.0   | Switch                       |
| 0.8.0   | Tabs                         |
| 0.9.0   | Tooltip                      |
| 0.10.0  | Popover                      |
| 0.11.0  | Dialog                       |
| 0.12.0  | Select                       |

## Phase 2 — Developer experience

Metadata source of truth and registry generator · CLI `nameless` (`init`, `add`, `theme apply`, `diff`) · official site
(Next static export) · Theme Builder · about ten fictional demo apps with radically different themes.

## Phase 3 — Icons

Icon catalog with normalised names and metadata, every icon in every style, `<Icon name variant />`, per-icon
components, `IconProvider` · animated icons (hover, click, focus, mount, loop, manual, state change).

## Phase 4 — AI ecosystem

Read-only MCP server · `llms.txt` / `llms-full.txt` · installable agent skill · token budget checks.

## Phase 5 — Expansion

The rest of [COMPONENTS.md](./COMPONENTS.md) in dependency order, the other themes (Glass, Liquid Glass, Terminal,
Material, Retro, Gaming, Corporate, Soft, Monochrome, High Contrast, Minimal, Modern SaaS, Brutalist), new icon
families (hand-drawn, pixel, spiky…), templates, npm publishing, and the final rename.
