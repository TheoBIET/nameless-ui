# AGENTS.md

Guide for every agent and human working on Nameless UI. Read this, then [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
and [docs/DECISIONS.md](docs/DECISIONS.md). [docs/PROGRESS.md](docs/PROGRESS.md) says where things stand.

## Ground rules

- **Everything in the repository is in English**: code, comments, docs, commits, PRs, task descriptions.
- Never re-create what exists: check `packages/nameless-ui/src/primitives` and `components` first.
- No new runtime dependency without an ADR in `docs/DECISIONS.md`. Today the only one is `@floating-ui/dom`.
- Accessibility and robustness are never traded for speed. Follow the WAI-ARIA Authoring Practices and native
  browser behaviour.
- No secrets, private data or proprietary code from other projects. Reference projects inspire; they are not copied.

## Commands

```sh
pnpm install          # Node 26, pnpm 12
pnpm check            # format check, lint, typecheck, tests, build — must pass before any PR
pnpm test             # Vitest across packages
pnpm format           # oxfmt
pnpm changeset        # describe a user-facing change
```

## Where things go

```text
packages/nameless-ui/src/
├── utils/<name>.ts                     tiny helpers, no React components
├── primitives/<name>/                  headless primitive: <name>.tsx, <name>.test.tsx, index.ts
└── components/<name>/                  styled component:
    ├── <name>.tsx                      React implementation (flat named exports: Dialog, DialogTrigger…)
    ├── <name>.css                      styles in @layer nameless.components, component tokens at the top
    ├── <name>.meta.ts                  metadata: description, props, examples, a11y, deps, tokens
    ├── <name>.test.tsx                 unit + interaction tests
    ├── <name>.stories.tsx              Storybook stories
    └── index.ts                        public exports
```

## Conventions

- **React 19**: `ref` is a normal prop; no `forwardRef`. Function components only.
- Files that use state, effects or event handlers start with `'use client';`. Keep stateless parts server-safe.
- Imports use explicit `.ts` / `.tsx` extensions (rewritten to `.js` on build).
- Props: extend the native element props (`ComponentProps<'button'>`), spread the rest on the DOM node, merge
  `className` with `cx('nl-<name>', className)`, compose user event handlers instead of replacing them.
- Controlled and uncontrolled: `value` / `defaultValue` / `onValueChange` (or `open` / `defaultOpen` /
  `onOpenChange`, `checked` / `defaultChecked` / `onCheckedChange`) through `useControllableState`.
- `asChild` on parts that render a single element the user may want to swap.
- State goes out through data attributes: `data-state`, `data-disabled`, `data-orientation`, `data-side`,
  `data-align`, `data-highlighted`, `data-placeholder`. Styling hooks go through `data-variant`, `data-size`,
  `data-tone`.
- CSS: classes `nl-<component>` and `nl-<component>-<part>`; component tokens `--nl-<component>-<property>`;
  only semantic tokens inside component rules, never raw colours. Respect `prefers-reduced-motion` (motion tokens
  handle it) and `forced-colors`.
- Focus: `:focus-visible` with the shared focus-ring tokens. Never remove an outline without a replacement.
- Tests: Testing Library queries by role and name; keyboard paths tested with `user-event`.

## Stories

Every component exports, as relevant: `Default`, `Variants`, `Sizes`, `States`, `Disabled`, `Loading`, `DarkMode`,
`Responsive`, `Accessibility`, `Composition`, `Customization`, `EdgeCases`. Stories must pass the a11y addon.

## Definition of Done (public component)

A component is done only when all of this is true — working visually is not enough:

1. Complete implementation, typed public API, `ref` reaches the right DOM node.
2. Keyboard, pointer and touch behaviour match the APG pattern; screen-reader names and states verified.
3. Responsive, works in every theme, light and dark, and in forced-colors mode.
4. Unit and interaction tests pass; Storybook a11y addon reports no violation.
5. Stories and `*.meta.ts` metadata complete; registry and docs regenerate without errors.
6. Renders on the server without errors (SSR test) and carries `'use client'` only where needed.
7. Exported from the package entry; bundle size recorded in the PR.
8. A changeset (`minor` for a new public component), a reviewed PR with green CI, no known regression.

## Workflow

- One branch and one PR per task: `feat/<component>`, `fix/<topic>`, `docs/<topic>`, `chore/<topic>`.
- Conventional commits (`feat(button): add loading state`), atomic, explicit.
- The AVA board (project UI-Lib) is the live task state: move your task (`inProgress` → `inReview` with the PR URL →
  `done` when merged) and keep its checklist ticked.
- **File ownership**: parallel agents never edit the same files. `packages/icons` and `packages/animated-icons` belong
  to the Codex icon agent only. Shared files (`package.json` exports, `src/index.ts`, `styles/index.css`, docs/*.md)
  are edited by the orchestrator when merging.
- Update `docs/PROGRESS.md` when a task lands, `docs/KNOWN_ISSUES.md` when you ship a known limitation, and
  `docs/DECISIONS.md` for any new architectural choice.
