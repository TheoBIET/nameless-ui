# Decisions

Architecture decision log. Newest at the bottom. Each entry: context, decision, consequences. Decisions 001–014 were
settled with the project owner in the founding session of 2026-12-11.

## ADR-001 — Working name (superseded by ADR-016)

- **Context:** "Slate UI" collides with the `@slate-ui` npm scope, the `slate-ui` GitHub org and the Slate.js editor;
  "Untitled UI" is an established commercial design system.
- **Decision:** the project started as "Nameless UI" (`@theobiet/nameless-ui`, prefix `nl`, repo
  `TheoBIET/nameless-ui`). Versions 0.1.0 to 0.4.0 were released under that name.
- **Consequences:** the prefix lives in one constant for generated files, so the rename in ADR-016 was scripted.

## ADR-002 — Plain CSS in cascade layers, data-attribute variants

- **Decision:** components ship plain CSS inside `@layer nothing.*`; variants and states are data attributes; class
  names use `nt-`. No CSS-in-JS, no CSS Modules, no Tailwind dependency.
- **Why:** zero consumer build step, RSC-safe, copy-paste friendly for the source registry, readable by agents, and any
  unlayered user CSS or Tailwind utility wins without `!important`.

## ADR-003 — Three token tiers, `light-dark()` for modes

- **Decision:** foundation → semantic → component custom properties. Semantic colours derive from foundation colours
  with `color-mix()`; light and dark values sit in one declaration with `light-dark()`; mode follows `color-scheme`.
- **Consequences:** browser floor is the 2024 baseline (Chrome 123, Safari 17.5, Firefox 120). Accepted.

## ADR-004 — React 19 only

- **Decision:** peer dependency `react@^19`. `ref` is a regular prop; no `forwardRef`.

## ADR-005 — Own primitives, Floating UI as the only runtime dependency

- **Decision:** primitives are written in-house with Radix Primitives as the functional reference (no Radix at
  runtime). Positioning uses `@floating-ui/dom` behind our `Popper` primitive.

## ADR-006 — One runtime package with subpath exports

- **Decision:** a single published runtime package (`.`, `./primitives`, `./icons`, `./animated-icons`, CSS subpaths)
  plus a separate CLI package that carries the MCP SDK. Internal folders stay fine-grained.
- **Why:** one install, two names to change at the rename, and subpath entry points keep tree-shaking intact.

## ADR-007 — `tsc` emit, no bundler for the runtime

- **Decision:** TypeScript 7 emits one module per source file; CSS/JSON copied as assets.
- **Why:** keeps `"use client"` directives per file, perfect tree-shaking, readable output, no bundler config.

## ADR-008 — Fixed versioning, one public component = one minor

- **Decision:** Changesets `fixed` group for both published packages, starting at `0.0.0`. Each new public styled
  component is a minor; primitives, utilities, icons and themes alone are patches.

## ADR-009 — Icons owned by a Codex agent, completeness rule

- **Decision:** the icon packages are built and maintained by a Codex agent (`codex exec -m gpt-6-astra`), sole writer
  of `packages/icons` and `packages/animated-icons`. Base set Phosphor (MIT, six weights) completed with Lucide (ISC),
  Tabler (MIT) and other compatible sets, normalised so all styles stay coherent. **An icon is published only when it
  exists in every published style**; incomplete icons stay in staging.
- **Consequences:** licenses and copyright notices are kept in `THIRD_PARTY_NOTICES.md` and in the published package.

## ADR-010 — Site: Next.js static export (superseded by ADR-019)

- **Decision:** the official site is a Next.js App Router app exported statically to GitHub Pages, built with the
  library and its own `site` theme.
- **Why:** proves Next/RSC compatibility (the stack of the largest future consumer) while staying static.

## ADR-011 — Co-located metadata as the source of truth

- **Decision:** each component has a `*.meta.ts`; registry JSON, docs props tables, `llms*.txt` and MCP answers are
  generated from it and validated against the TypeScript types in CI.

## ADR-012 — Autonomous delivery workflow

- **Decision:** one branch and pull request per brick; CI plus an agent code review gate the merge; the orchestrator
  merges. The project owner reviews globally at the end of each autonomous session.

## ADR-013 — Themes scoped by attribute

- **Decision:** `data-nt-theme="<name>"` scopes a theme; Neutral is the `:root` default. Several themes can coexist on
  one page (Storybook, site comparisons, demo apps) without JSX changes.

## ADR-014 — First themes: Neutral, Neo Brutalist, Editorial; Glass postponed

- **Decision:** the first slice ships the three most distinct directions. Glass waits: `backdrop-filter` blur on large
  grids froze WebKit in a sibling project's CI.

## ADR-015 — Registry validation without the TypeScript compiler API

- **Context:** TypeScript 7 (native) exposes no JavaScript API, and the registry must catch drift between metadata and
  code.
- **Decision:** each `<name>.meta.ts` exports `export const meta: ComponentMeta`. The registry generator parses
  `interface XProps` / `type XProps = … & { … }` declarations with a small, unit-tested parser (following local
  `extends` and intersections) instead of loading a second compiler. Dependencies come from the import graph, not from
  hand-written lists.
- **Consequence:** no extra dependency and a fast build; exotic prop type shapes (mapped or conditional types) must be
  avoided in public props or documented by name in the sources.

## ADR-016 — Final name: nothing ui

- **Context:** the owner created the `getnothing` GitHub organisation and bought `getnothing.dev`.
- **Decision:** the brand is **nothing ui** (lowercase wordmark; "Nothing UI" in prose). Repo `getnothing/ui`
  (transferred, so history, pull requests, releases and old URLs are kept). Packages `@getnothing/ui` (runtime) and
  `@getnothing/cli` (binary `nothing`, MCP server); private workspace packages use the same scope. CSS prefix `nt`
  (`.nt-*`, `--nt-*`, `data-nt-*`), cascade layer `@layer nothing`. The runtime package lives in `packages/ui`. Site:
  `https://getnothing.dev`.
- **Consequences:** fixed versioning continues from 0.4.0 under the new package name. "Nothing" is also a consumer
  electronics brand; acceptable for an open-source UI library, kept in mind if the project ever ships a product.

## ADR-017 — One repository per project, a monorepo of submodules for development (amended by ADR-021)

- **Context:** getnothing will publish many independent libraries. Each must be clonable, versioned, tested and
  released on its own, while day-to-day work spans several of them with live reload.
- **Decision:** every project is its own repository in the `getnothing` organisation (`ui`, `icons`, `storybook`,
  `config`, `cli`, `mcp`, `website`, `boilerplate`), with its own README, GitHub Pages site, CI, Changesets and
  releases. [getnothing/monorepo](https://github.com/getnothing/monorepo) holds them as git submodules; its pnpm
  workspace links the projects that are present (`linkWorkspacePackages`), so cross-project dependencies are plain
  semver ranges that resolve locally in the monorepo and from npm elsewhere. CI and release workflows are reusable
  workflows in `getnothing/config`: they check out the monorepo with every sibling at its latest `main` and test the
  calling repository in its slot. History was kept: `icons`, `storybook` and `config` were extracted with
  `git filter-repo`; this repository keeps its full history with the runtime package moved to the root and the
  registry generator in `registry/`.
- **Consequences:** a change spanning projects is one pull request per repository. Changesets' own CLI cannot run
  inside the monorepo (it resolves the monorepo as its root), so changesets are written by the monorepo's
  `pnpm changeset` script and applied by CI in a standalone checkout. Until npm publishing is enabled, a repository
  cloned alone cannot install its `@getnothing/*` dependencies; develop in the monorepo.

## ADR-018 — Gitmoji commits, shared agent skills

- **Context:** the maintainer's other projects use gitmoji commit messages and a common set of agent skills; this
  organisation started with Conventional Commits and no skills checked in.
- **Decision:** every getnothing repository uses the `gitmoji` skill's convention for commits and pull request titles
  (emoji + lowercase English subject of at most 50 characters, no AI attribution). Existing history was rewritten to
  the convention on 2026-12-11 (messages only; trees, authors and dates unchanged; release tags moved to the rewritten
  commits). Agent skills are checked in under `.agents/skills` with `.claude/skills` links and a `skills-lock.json`;
  the organisation's own skills are published in [getnothing/skills](https://github.com/getnothing/skills).
- **Consequences:** Changesets' version commits are written as `🔖 version packages` by the shared release workflow.
  Commit SHAs before 2026-12-11 changed; old clones must be re-cloned or hard-reset.

## ADR-019 — Official site built with @getnothing/docs

- **Context:** ADR-010 planned a Next.js static export for the site. Every getnothing project now needs a site in the
  same layout on GitHub Pages, and a Next.js app per project would repeat the shell, search and theming many times.
- **Decision:** the official site, like every getnothing Pages site, is built with
  [@getnothing/docs](https://github.com/getnothing/docs): Markdown and MDX content plus generated pages (one per
  component, from its `*.meta.ts` and stories), prerendered with Vite and React 19, styled with this library and its
  `site` theme. The reasons for Vite over Next.js and Docusaurus are in the docs repository's `.github/DECISIONS.md`.
- **Consequences:** Next/RSC compatibility is no longer proven by the site; it stays covered by the SSR tests of every
  component. `docs/DESIGN.md` keeps describing the site; where it names `apps/site`, read the docs-generated site.

## ADR-021 — Version ranges between getnothing packages, Node at the current LTS (amends ADR-017)

- **Context:** ADR-017 asked for "plain semver ranges" between projects, and repositories wrote `^0.x.y`. Before 1.0
  a caret only accepts patches (`^0.11.2` refuses `0.12.0`), so every minor of a dependency broke the monorepo install
  of its dependents: five projects asked for `@getnothing/docs@^0.1.4` while docs was at 0.2.4, and
  `@getnothing/ui` would have refused `@getnothing/icons@0.2.0`. `@getnothing/docs` also used `workspace:^`, which
  cannot resolve in a repository cloned alone, and `engines.node` varied from `>=22` to `>=26` (found by the L7
  audit, UIL-51; decided by the maintainer on 2026-12-11).
- **Decision:** between getnothing packages, before 1.0, depend on `>=X.Y.Z <1`: `X.Y.Z` is the lowest version the
  dependent really needs (the release that added what it uses), up to the next major. From 1.0 on, `^X.Y.Z`. Never
  `workspace:` across repositories. `*` only in private apps. A 0.x minor is not treated as breaking between our own
  packages; real breaking changes go through the deprecation policy (ADR-020, proposed) and a major changeset.
  `engines.node` of every package that declares it is `>=` the current Node LTS: `>=26` today.
- **Consequences:** a dependency's minor release no longer requires a pull request in each dependent. Raising the
  floor is a deliberate change made when a dependent starts using something newer. When the Node LTS moves, every
  `engines.node` moves with it, with a changeset for published packages.
