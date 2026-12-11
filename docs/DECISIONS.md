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

## ADR-020 — Public contracts, breaking changes and deprecations (Accepted)

- **Status:** Accepted on 2026-12-11 (UIL-126): the maintainer accepted the nine recommendations of the proposal
  (recorded under _Decisions_ below). Implemented in the same change, except the CLI parts (separate task).
- **Context:** consumers depend on more than the TypeScript API: they write CSS against `--nt-*` tokens, `.nt-*`
  classes and `data-*` attributes, install items by registry id, and script the CLI. Nothing says which of these are
  public, what counts as breaking, or how something is retired: `status` only accepts `experimental` and `stable`
  (`registry/src/generate/validate.ts`), and a removal can merge with a `patch` changeset. The comparison with Radix,
  React Aria and Ariakit is in [research/deprecation-policies.md](research/deprecation-policies.md).

### 1. What is public

A contract is public when it is **documented in a generated source of truth** (`tokens.json`, a `*.meta.ts`, the
registry schema). What is not documented there is internal, even if a consumer can see it in the DOM.

| Contract                | Source of truth                                  | Public                                                         | Not public                                                                    |
| ----------------------- | ------------------------------------------------ | -------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| JS API                  | entry points `.`, `./primitives`, `./tokens`     | exported names, part names, props (name, type, default)        | anything not exported from an entry point; context objects; internal hooks    |
| Callbacks and events    | `meta.parts[].props`                             | `on*` props, their arguments, `preventDefault()` semantics     | internal `CustomEvent`s on `document` (e.g. the tooltip's open event)         |
| Design tokens           | `src/tokens/tokens.json`, `meta.tokens`          | names, tier, category, unit (a length stays a length)          | default **values** (a visual change is not breaking)                          |
| Styling hooks           | `meta.parts[].dataAttributes`, part class names  | `data-*` names and values, `.nt-<component>[-<part>]` classes  | DOM nesting and elements that are not a documented part; undocumented classes |
| Theming                 | `data-nt-theme`, `data-nt-mode`, `data-nt-scope` | attribute names, shipped theme names, cascade layer names      | the order of declarations inside a layer                                      |
| Package                 | `package.json` `exports`                         | subpaths, CSS file paths, peer dependency ranges               | files under `dist/` not reachable from `exports`                              |
| Registry                | `r/index.json`, `r/<id>.json`                    | item ids (`<slug>`, `primitive:<name>`, `util:<name>`), schema | file layout inside an item (the CLI rewrites it)                              |
| CLI (`@getnothing/cli`) | its own docs                                     | commands, flags, exit codes, `nothing.json` schema, `--json`   | human-readable output text                                                    |

Accessibility fixes (roles, ARIA wiring, focus order) are never blocked by this policy, even when they change the DOM:
they are patches with a note.

### 2. Lifecycle and status

`experimental` → `stable` → `deprecated` → removed. The status lives on a component (`meta.status`); a single prop,
part, data attribute or token is deprecated with a `deprecated` field instead:

```ts
interface Deprecation {
  since: string; // version that deprecated it
  removeIn: string; // first version allowed to remove it
  replacement?: string; // new name, slug or token, when there is one
  reason: string; // one sentence, shown in warnings and docs
}
```

- **Experimental** components are outside the policy: they may break in any minor, with a `**Breaking:**` line in
  the changeset and no deprecation window. A component becomes `stable` only through a changeset that says so, and
  going back from `stable` or `deprecated` to `experimental` is itself a breaking change.
- **Deprecated** items keep working until `removeIn`. The registry index, the docs page, `llms*.txt` and the MCP answers
  show them as deprecated with their replacement, so agents stop generating them.

### 3. What counts as breaking, per contract

| Change                                                              | 0.x (now)                   | From 1.0       |
| ------------------------------------------------------------------- | --------------------------- | -------------- |
| Remove or rename an export, part, prop, token, data attribute/value | minor + `**Breaking:**`     | major          |
| Narrow a prop type, change a default behaviour, change a token unit | minor + `**Breaking:**`     | major          |
| Remove a theme, a subpath export, a registry id                     | minor + `**Breaking:**`     | major          |
| Deprecate something (alias and warning added)                       | minor + `**Deprecated:**`   | minor          |
| Add a component, part, prop, token, data attribute value            | minor (ADR-008)             | minor          |
| Change a token default value or a visual detail                     | patch or minor, with a note | patch or minor |
| Fix a bug, an accessibility issue                                   | patch                       | patch          |

In 0.x, `0.MINOR` is the compatibility boundary (`^0.11.2` never installs `0.12.0`), so a breaking change rides a
minor; a `major` changeset would jump to `1.0.0` and is never used before 1.0 is decided.

### 4. Deprecation window

- **0.x:** an item deprecated in `0.N` can be removed in `0.N+1` at the earliest: at least one minor release ships the
  warning.
- **From 1.0:** an item deprecated in `X.y` can be removed in `(X+1).0` at the earliest, and no sooner than three months
  after the deprecation shipped. Removals are batched into majors.
- The window counts from the release that ships the warning: a new deprecation's `since` is the version the change
  releases, and `removeIn` is at least the earliest removal above. A shipped deprecation keeps its `since`, and its
  `removeIn` may only move later. CI checks all of this; the three months from 1.0 are checked by the reviewer.
- Removing something that was never deprecated is allowed only for experimental components and for changes that cannot
  be aliased (renaming a `data-*` value or a part class), and then always counts as breaking.

### 5. Aliases and warnings, per contract

| Contract           | Alias during the window                                                                             | Warning                                                                |
| ------------------ | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Export, part       | `export const Old = New` with JSDoc `@deprecated`                                                   | editor strikethrough; dev-only `console.warn`, once per name           |
| Prop               | old prop still read and mapped to the new one; JSDoc `@deprecated`                                  | dev-only `console.warn`, once per name                                 |
| Token              | generated: `--nt-new: var(--nt-old, <value>)`; the Tailwind bridge keeps the old utility            | `tokens.json` flag; docs, MCP and a CLI check list uses in project CSS |
| Component token    | same pattern at the top of the component CSS                                                        | same                                                                   |
| `data-*` attribute | both attributes rendered                                                                            | docs and changeset only                                                |
| `data-*` value     | none possible (one attribute holds one value): breaking, batched into a major                       | —                                                                      |
| Part class         | none yet (`className` holds one class, with no `deprecated` field): breaking, like a `data-*` value | docs and changeset only                                                |
| Registry id        | `r/<old>.json` kept with `"deprecated": { replacement }`; `nothing add <old>` installs the new one  | CLI warning                                                            |

Dev-only warnings go through one helper, `warnDeprecated(key, message)`, guarded by
`process.env.NODE_ENV !== 'production'` and deduplicated per key, so production bundles drop them.

**Token alias direction.** CSS cannot alias both ways (`--a: var(--b); --b: var(--a)` is a cycle and both become
invalid). The generated alias keeps **overrides** of the old token working (`:root { --nt-old: … }` still themes
every component, under a theme too: a theme re-declares the replacement with the same `var(--nt-old, <theme value>)`);
CSS that **reads** `var(--nt-old)` gets nothing once the library stops declaring it, so the changeset lists such reads
under Migration and the CLI check finds them.

### 6. Changelog format

Changesets stay the only changelog source. A changeset that breaks or deprecates starts its summary with a marker and
ends with a migration list:

```md
---
'@getnothing/ui': minor
---

**Deprecated:** `--nt-radius-surface` is renamed `--nt-radius-panel`; the old name keeps working until 0.14.0.

Migration:

- `--nt-radius-surface` → `--nt-radius-panel` (overrides keep working; replace `var(--nt-radius-surface)` reads)
```

Markers: `**Breaking:**`, `**Deprecated:**`. `Migration:` is required after either one.

### 7. Enforcement in CI

- The registry build writes a **contract snapshot**, `registry/contract.json`: every public name from the table in §1
  (exports, parts, props, callbacks, data attributes and values, part classes, tokens with tier and unit, component
  tokens, theme names, subpath exports, registry ids), each with its status and `deprecated` field. It is committed,
  and CI fails when it is stale, like `tokens.css` today.
- `registry/scripts/contract.ts --check` compares the snapshot with the base branch's (details under
  _Implementation_):
  - a name removed or renamed from a stable contract needs a pending `.changeset/*.md` for `@getnothing/ui` with the
    bump of §3 and a `**Breaking:**` marker; a deprecated name may only go once its `removeIn` is reached;
  - a newly deprecated name needs a `**Deprecated:**` changeset and a window tied to its release (§4);
  - entries that are experimental on the base branch are skipped.
- `validate.ts` accepts `status: 'deprecated'`, requires a valid `deprecated` field whenever an item is deprecated,
  checks that `replacement` exists and that `removeIn` leaves the window of §4, and the registry index and
  `docs/COMPONENTS.md` show the status.

### Decisions (maintainer, 2026-12-11)

1. Before 1.0 a breaking change is a `minor` changeset marked `**Breaking:**`; `major` only from 1.0, which is tied to
   the stable criteria of UIL-113. CI in 0.x requires the marker, not a major.
2. Window as in §4: one minor at the earliest in 0.x; the next major and no sooner than three months from 1.0.
3. Token aliases as in §5 (`--nt-new: var(--nt-old, <value>)`); reads of the old name are listed under Migration and
   found by a CLI check.
4. Dev-only `console.warn`, once per name, guarded by `process.env.NODE_ENV`; tokens are flagged in `tokens.json`,
   the docs, the MCP answers and the CLI check (a separate task in `getnothing/cli`).
5. Public is what a generated source of truth documents; `PartMeta` gains `className` so part classes enter the
   snapshot.
6. A renamed `data-*` value is always breaking and batched; allowed before 1.0 with the `**Breaking:**` marker.
7. Experimental components are exempt: they may break in any minor with a `**Breaking:**` line.
8. `registry/contract.json` and its check live in this repository first; a reusable step in `getnothing/config` comes
   later.
9. Step 2 as proposed; the CLI work (deprecated registry ids, `nothing add <old>`, the project CSS check) is its own
   task.

### Implementation

- **Types.** `Deprecation` lives in `src/utils/deprecation.ts` (also exported from `@getnothing/ui/tokens`), with
  `warnDeprecated(key, message)`. `ComponentMeta.status` accepts `deprecated`; `ComponentMeta`, `PartMeta`,
  `PropMeta`, `DataAttributeMeta`, component tokens and `TokenDefinition` take an optional `deprecated` field;
  `PartMeta` takes an optional `className`.
- **Validation** (`registry/src/generate/validate.ts`): `status: 'deprecated'` if and only if a `deprecated` field;
  `since` and `removeIn` semver with `removeIn` at least `earliestRemoval(since)` (next minor in 0.x, next major
  from 1.0); a non-empty `reason`; `replacement` names something in the
  same scope (another component, part, prop of the part, attribute of the part, component token). A `className` must
  be `nt-<slug>` or `nt-<slug>-<part>` and be styled in the component CSS.
- **Tokens** (`src/tokens/render.ts`). A deprecated token **with** a replacement is no longer declared: its
  replacement reads it first (`--nt-new: var(--nt-old, <value>)`, nested when several old names lead to one token),
  the Tailwind bridge keeps the old utility on the replacement, and `tokens.json` lists it with its `deprecated` field.
  Replacement and old name share tier and category. A deprecated token **without** a replacement stays declared.
  Themes must set the new name (an old name throws) and re-declare it as `var(--nt-old, <theme value>)`, because the
  theme layer beats the tokens layer on the same element: an app's override of the old name keeps working under a
  theme, as the new name's does. The library's own CSS may not read a renamed token (a test scans `src/**/*.css`).
- **Catalogue.** `r/index.json` carries a deprecated component's `deprecated` field; `llms.txt`, `llms-full.txt` and
  the docs component page mark deprecated components, parts, props, data attributes and component tokens with their
  replacement.
- **Snapshot.** `pnpm --filter @getnothing/ui contract` writes `registry/contract.json`: one entry per public name,
  keyed `<kind> <name>` (`token --nt-primary`, `prop dialog/DialogContent.size`,
  `export @getnothing/ui#Dialog`, `data-value dialog/DialogContent[data-size=sm]`…), with its status, its parent
  (a deprecation of a part covers its props) and the details whose change can break.
- **Check** (`registry/scripts/contract.ts --check`, run by `check-types`, so by CI): the committed snapshot must be
  up to date; then it is compared with the base branch's: the pull request's base on GitHub Actions (fetched), else
  `origin/main`, or `$CONTRACT_BASE` (`none` skips). Only changesets added by the change count. Rules:
  - exemption rests on the base status only: an entry experimental on the base branch is skipped (its removal is
    printed as a notice asking for the `**Breaking:**` line); a stable or deprecated entry going back to
    `experimental` is breaking, reported on the topmost entry;
  - a stable entry removed, a prop made required, or a token changing tier or category needs a changeset for
    `@getnothing/ui` marked `**Breaking:**` with at least a `minor` bump (0.x) or a `major` (from 1.0);
  - a removed entry that was deprecated (itself or a parent) needs the release version to reach its `removeIn`;
  - a removed component, part, prop, data attribute, token or component token that was never deprecated is refused
    (§4); data values and part classes, which cannot be aliased, only need the `**Breaking:**` changeset, and so do
    exports that are not parts, themes and subpaths, which have no `deprecated` field in a source of truth yet;
  - a new deprecation needs a `minor` changeset marked `**Deprecated:**`, `since` equal to the version the change
    releases (`nextVersion` of the added changesets) and `removeIn` at least `earliestRemoval(since)`; a shipped
    deprecation may not change `since` nor move `removeIn` earlier;
  - a marked changeset needs a `Migration:` list;
  - other detail changes (a prop type or default) are printed as notices for the reviewer, not failures.
- **Not done here:** the CLI parts (deprecated registry ids, `nothing add <old>`, the project CSS check) and filling
  `className` in the existing metas.

### Consequences

- Every rename costs an alias and a window; renames are batched and justified.
- `meta.ts`, `TokenDefinition`, the registry index and the CLI gain a `deprecated` field; the CLI gains a check of
  project CSS (separate task in `getnothing/cli`).
- The snapshot diff shows reviewers every contract change in one file, the way API Extractor's report does.
- 1.0 needs its own decision: from that release `major` changesets become the only way to break.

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
  packages; real breaking changes go through the deprecation policy (ADR-020): a `minor` changeset marked
  `**Breaking:**` before 1.0, a `major` from 1.0.
  `engines.node` of every package that declares it is `>=` the current Node LTS: `>=26` today.
- **Consequences:** a dependency's minor release no longer requires a pull request in each dependent. Raising the
  floor is a deliberate change made when a dependent starts using something newer. When the Node LTS moves, every
  `engines.node` moves with it, with a changeset for published packages.
