# AGENTS.md

Guide for every agent and human working on Nothing UI. Read this, then [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
and [docs/DECISIONS.md](docs/DECISIONS.md). [docs/PROGRESS.md](docs/PROGRESS.md) says where things stand.

## Ground rules

- **Everything in the repository is in English**: code, comments, docs, commits, PRs, task descriptions.
- Never re-create what exists: check `src/primitives` and `src/components` first.
- No new runtime dependency without an ADR in `docs/DECISIONS.md`. Today the only one is `@floating-ui/dom`.
- Accessibility and robustness are never traded for speed. Follow the WAI-ARIA Authoring Practices and native
  browser behaviour.
- No secrets, private data or proprietary code from other projects. Reference projects inspire; they are not copied.

## Commands

This repository is the `packages/ui` submodule of [getnothing/monorepo](https://github.com/getnothing/monorepo):
work from the monorepo root (Node 26, pnpm 12).

```sh
pnpm install
pnpm --filter @getnothing/ui build       # also validates every *.meta.ts against the code and builds the registry
pnpm --filter @getnothing/ui test        # unit and registry tests
pnpm --filter @getnothing/ui lint
pnpm --filter @getnothing/ui check-types
pnpm --filter @getnothing/ui registry    # registry/dist/public: r/*.json, llms.txt, llms-full.txt
pnpm test:stories                        # every story as a browser test (apps/storybook)
pnpm changeset packages/ui minor "Add Dialog"
```

## Where things go

```text
src/
├── utils/<name>.ts                     tiny helpers, no React components
├── primitives/<name>/                  headless primitive: <name>.tsx, <name>.test.tsx, index.ts
└── components/<name>/                  styled component:
    ├── <name>.tsx                      React implementation (flat named exports: Dialog, DialogTrigger…)
    ├── <name>.css                      styles in @layer nothing.components, component tokens at the top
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
  `className` with `cx('nt-<name>', className)`, compose user event handlers instead of replacing them.
- Controlled and uncontrolled: `value` / `defaultValue` / `onValueChange` (or `open` / `defaultOpen` /
  `onOpenChange`, `checked` / `defaultChecked` / `onCheckedChange`) through `useControllableState`.
- `asChild` on parts that render a single element the user may want to swap.
- State goes out through data attributes: `data-state`, `data-disabled`, `data-orientation`, `data-side`,
  `data-align`, `data-highlighted`, `data-placeholder`. Styling hooks go through `data-variant`, `data-size`,
  `data-tone`.
- CSS: classes `nt-<component>` and `nt-<component>-<part>`; component tokens `--nt-<component>-<property>`;
  only semantic tokens inside component rules, never raw colours. Respect `prefers-reduced-motion` and
  `forced-colors`.
- Motion (rules in [docs/DESIGN.md](docs/DESIGN.md#component-motion), enforced by `styles.test.ts`): name every
  transitioned property, never `transition: all`; durations and curves come from tokens, never a literal `ms`, `s` or
  `cubic-bezier()`. Exits are faster and smaller than entrances (`--nt-duration-exit`, `--nt-exit-scale`). Under reduced
  motion movement stops and fades stay: use `--nt-duration-enter` / `--nt-duration-exit` for opacity, and the resolved
  movement tokens (`--nt-enter-distance`, `--nt-press-scale-control`…), not the theme-level ones they derive from.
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
8. Its stories pass the Storybook reflow checks at 200 % and 400 % zoom (`pnpm test:stories`, 320 px wide): grids use
   `minmax(min(Npx, 100%), 1fr)`, fixed widths `min(Npx, 100%)`, wide demos `layout: 'fullscreen'`.
9. A changeset (`minor` for a new public component), a reviewed PR with green CI, no known regression.

## Workflow

- One branch and one PR per task: `feat/<component>`, `fix/<topic>`, `docs/<topic>`, `chore/<topic>`.
- **Gitmoji commits** (the `gitmoji` skill in `.agents/skills`): `<emoji> <subject>`, unicode emoji, lowercase imperative
  English, at most 50 characters, no period, e.g. `✨ add loading state to button`. One logical change per commit; a
  short body only when the why is not obvious. No `Co-Authored-By` trailer or AI attribution. Pull request titles
  follow the same rule (they become the squash commit). Release commits are `🔖 version packages`.
- **Agent skills** live in `.agents/skills` (linked from `.claude/skills`, sources in `skills-lock.json`): `impeccable`
  for UI design and polish, `vercel-react-best-practices` and `react-doctor` for React code, `vitest` for tests,
  `frontend-design`, and `gitmoji`.
- The AVA board (project UI-Lib) is the live task state: move your task (`inProgress` → `inReview` with the PR URL →
  `done` when merged) and keep its checklist ticked.
- **File ownership**: parallel agents never edit the same files. Icons are another repository
  ([getnothing/icons](https://github.com/getnothing/icons)), owned by the Codex icon agent. Shared files
  (`package.json` exports, `src/index.ts`, `src/styles.css`, docs/*.md) are edited by the orchestrator when merging.
- **Releases**: a pull request that changes the package carries a changeset (`pnpm changeset packages/ui …` at the
  monorepo root). On merge, the Release workflow applies it, tags `v<version>` and creates the GitHub Release.
- Update `docs/PROGRESS.md` when a task lands, `docs/KNOWN_ISSUES.md` when you ship a known limitation, and
  `docs/DECISIONS.md` for any new architectural choice.
