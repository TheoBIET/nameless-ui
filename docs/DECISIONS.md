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

## ADR-022 — Charts: `@getnothing/charts` on its own SVG, build-time chart colours in `ui`

- **Status:** Accepted on 2026-12-11 (UIL-147), by the orchestrator on the maintainer's behalf. The implementation
  tasks are sub-tasks of UIL-147.
- **Context:** COMPONENTS.md lists Charts, and the dashboard block (UIL-100) needs at least a sparkline. The research in
  [research/anti-slop-references.md](research/anti-slop-references.md) §7 sets the look (axes, marks, tooltip, motion)
  from Evil Charts (MIT), Arc (palette), Kobra (single-hue ramp) and BoardUI (chart cards). It also lists what every
  source leaves out: patterns assigned to series, a keyboard legend, keyboard data points, a data table and reduced
  motion on every type. Every chart engine is a runtime dependency, and `ui` allows only `@floating-ui/dom` (ADR-005).
  The research left three questions open: the package, the engine and the chart tokens.

### 1. Package

- Charts ship as **`@getnothing/charts`**, in its own repository `getnothing/charts`. ADR-017 gives it its own CI,
  Changesets and docs site (`charts.getnothing.dev`, ADR-019). It is a submodule at `packages/charts` in the monorepo.
- **Peer dependencies:** `react@^19` and `@getnothing/ui@>=X.Y.Z <1` (ADR-021), where X.Y.Z is the first ui release
  with the chart tokens.
  - Charts reuse ui's primitives: `Popper` for the tooltip, `RovingFocus` for data points, `VisuallyHidden` and
    `Presence`.
  - They also reuse ui's tokens and its EmptyState and Skeleton components.
  - Charts never get a second copy of any of these.
- **Dependencies:** `d3-scale@^4` and `d3-shape@^3` (ISC). They are installed, not bundled: ADR-007 applies here too
  (`tsc` emit, one module per file), so no third-party notice is needed.
- **CSS:** plain CSS in a new layer, `nothing.charts`, which comes after `nothing.components`. The charts stylesheet
  repeats ui's layer statement with `nothing.charts` appended, so the order holds whichever file loads first. App
  utilities still win (UIL-118).
- **Who owns which tokens:**
  - `ui` owns the colour tokens of charts (§3), because themes must set them and `contrast.test.ts` must gate them.
  - The charts package owns its geometry tokens: `--nt-chart-stroke-width`, `--nt-chart-grid-dash`,
    `--nt-chart-bar-radius`.
  - No name is declared by both packages.
- **Contract:** charts gets its own contract snapshot and deprecation policy, as in ADR-020.
  - Every chart starts `experimental`.
  - Its public API is our props only. No engine type or prop is part of it.

### 2. Engine: our own SVG, with d3-scale and d3-shape

Measured on 2026-12-11 with esbuild (minified and gzipped, React external) for the five first types:

| Option                                     | Size, 5 types         | Runtime dependencies                                                    | Server render                          | Styling                                    | Accessibility we would still build                                                            |
| ------------------------------------------ | --------------------- | ----------------------------------------------------------------------- | -------------------------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------- |
| **Own SVG + d3-scale + d3-shape (chosen)** | **22 KB**             | d3-scale, d3-shape (and their d3 dependencies)                          | yes: a Sparkline is a server component | our classes, `data-*` and tokens (ADR-002) | all of it (it is the contract below)                                                          |
| Recharts 3.11 (peer)                       | 144 KB (Line: 105 KB) | Redux Toolkit, react-redux, immer, reselect, es-toolkit, victory-vendor | no: client only                        | props per element, `recharts-*` classes    | patterns, legend buttons, data table, series navigation; we would override its keyboard layer |
| ECharts 6 (SVG renderer)                   | 196 KB                | zrender                                                                 | partial                                | an imperative options object               | everything; its `aria` module only writes a description                                       |

- **Recharts would leak into our contract.** A wrapper must either expose Recharts' composition API, which puts its
  props in our ADR-020 contract, or hide it and rebuild an API anyway. Its 2→3 major changed that API. As a peer
  dependency, every Recharts major would also become a breaking change for our users.
- **Evil Charts gains nothing from Recharts for us.** What we take from Evil Charts is values: the dash `3 3`, radii,
  stroke widths and timings. Values are facts and may be cited (§9 of the research). Its code is shadcn-style Recharts
  composition with none of the accessibility contract. We would rewrite most of it either way.
- **The cost of our own SVG** is the build: the axes, ticks, stacking, sizing and tooltip placement. d3-scale covers
  ticks and time scales, and d3-shape covers the paths, arcs and stacks. The five types share one cartesian frame,
  except Donut and Sparkline. visx was considered too: it wraps the same d3 modules in React components, which is one
  more layer for what we use.
- **Sizing.**
  - A Sparkline has no axes. It is a `viewBox` SVG with `preserveAspectRatio="none"` and
    `vector-effect: non-scaling-stroke`: no JavaScript, and it renders on the server.
  - Charts with axes render on the server at a default width. They measure their container with `ResizeObserver`
    after hydration, so tick text never stretches.

### 3. Chart colours: generated at build time from the accent, gated by `contrast.test.ts`

Tokens, all in the semantic tier, category `color`:

- **`--nt-chart-1` … `--nt-chart-5`**, the categorical series.
- **`--nt-chart-sequential-1` … `--nt-chart-sequential-5`**, one hue on a lightness ramp (Kobra's idea), for
  heatmaps and magnitude.
- Each is a `light-dark()` of two `oklch()` literals. The literals are inside the sRGB gamut by construction: the
  generator lowers chroma until they are. So browsers never gamut-map them differently, and they stay within the
  current floor (ADR-003).

**Why they are not a CSS formula on the accent.** The research expected relative colour
(`oklch(from var(--nt-primary) …)`). Two facts rule it out:

1. **Neutral's accent is achromatic.** `--nt-primary` is `#18181b` / `#f4f4f5`, and relative colour cannot read a hue
   from grey: every series would come out grey.
2. **No fixed formula passes the gate for every hue.** A prototype tried formulas of the form
   `oklch(Lᵢ Cᵢ calc(h + oᵢ))`, with fixed lightness, chroma and hue offset per series, optimised for the worst case
   over every hue.
   - Five series reach at best a minimum ΔE2000 of **5.4** (light) and **7.0** (dark) under colour-vision-deficiency
     simulation, below the gate of 9.
   - A palette chosen per hue reaches **13.5 or more** for every hue (the prototype's method is described below).

**Decision.** A pure function, `chartPalette({ anchor, hue?, surfaces })`, in `src/tokens`, runs inside
`scripts/generate.ts` and writes each theme's chart tokens.

- **Series 1 is the accent** (`--nt-primary` of the theme): the ink in Neutral, the accent elsewhere. If the accent is
  under 3:1 on a surface, its lightness moves until it passes.
- **Series 2 to 5** are picked from a fixed grid, in a fixed order:
  - hues: the seed hue + k·30°;
  - eight lightness steps per mode;
  - three chroma levels.
  - Each step takes the candidate that keeps the smallest colour-vision ΔE to the series already chosen as large as
    possible.
- **The seed hue** is the accent's hue when its chroma is 0.03 or more. Otherwise it is the theme's `chartHue`, a new
  optional field of `ThemeDefinition`: Neutral sets one.
- **The sequential ramp** uses the seed hue with lightness 0.92 → 0.40 in light mode and 0.30 → 0.82 in dark mode,
  with chroma rising with the step.
- `generate --check` keeps the committed CSS in step. The accent stays the single input.
- The function is exported from `./tokens`, so a theme builder (the CLI, UIL-110 tooling) can generate chart colours
  for a custom accent.

**Gate.** `contrast.test.ts` learns `oklch()`; it still throws on any syntax it does not know. It checks, for every
shipped theme and both modes:

- **Contrast:** every series is at least 3:1 on `background`, `surface-subtle` and `surface-raised` (WCAG 1.4.11).
- **Pairs of series:** the ΔE2000 of every pair is at least 9, with normal vision and under the Machado 2009
  simulations of protanopia, deuteranopia and tritanopia at full severity.
- **Sequential ramp:** lightness is monotonic, and adjacent steps have a ΔE2000 of 8 or more under the same four
  simulations. The strongest step is at least 3:1 on the surfaces.
- **Every hue:** a sweep runs `chartPalette` over hues 0 to 355° in 5° steps, on the worst surfaces of the shipped
  themes. It fails if any hue breaks a rule. That makes "accessible by construction" a test, not a claim.

**The prototype behind these numbers** worked on the worst surfaces of the four shipped themes, from `#ffffff` to
`#e9ebea` in light and from `#0a0a0b` to `#25282b` in dark. The greedy grid method reached:

- for every seed hue, a worst-case pair ΔE of **13.5** (light) and **13.9** (dark), with the series at 3:1 or more;
- for the sequential ramp, adjacent ΔE of at least **8.4** (light) and **9.7** (dark) over every hue.

The token task recomputes these numbers in the test.

**Trade-off accepted, and how it meets the ten base variables (UIL-110).**

- Chart colours are derived values, not base variables.
- Once direction D lands, the generator reads each theme's `accent` base value instead of `--nt-primary`.
- An app that changes the accent at runtime keeps the theme's chart palette. That palette was validated on the theme's
  surfaces, so it stays legible; it just does not follow the new accent.
- To follow it, the app regenerates the tokens with `chartPalette`, or with the theme builder, or sets them by hand.
  The docs say so.
- A runtime helper that reads the computed accent and writes the tokens can be added later, if apps ask for it. No CSS
  formula can, because it would fail the gate.
- Patterns (§4) keep charts readable when someone picks poor colours.

### 4. The accessibility contract

Every chart type meets this before it leaves `experimental`. These are the gaps the sources leave.

- **Name.**
  - A `title` is required, and a `description` is optional.
  - Interactive charts render a `figure` with `role="group"`, labelled by the title and described by the description.
  - A Sparkline renders `role="img"` with a generated `aria-label`: the first, last, minimum and maximum values,
    formatted with `Intl`. A `label` prop can replace it.
- **Patterns.**
  - With more than one series, each series gets a pattern by default (`patterns="auto"`, or `"always"` or
    `"never"`), so colour is never the only cue (WCAG 1.4.1).
  - Fills use five patterns: solid, diagonal hatch, dots, cross-hatch and vertical lines.
  - Lines use dash arrays and marker shapes: circle, square, triangle, diamond and cross.
  - A series toggled off in the legend dims to 30%.
  - Under `forced-colors: active`, series take system colours and patterns carry the distinction.
- **Legend.**
  - A list with one `button` per series and `aria-pressed`, toggled with Enter or Space.
  - The last visible series cannot be toggled off: it is `aria-disabled`, with the reason in its description.
- **Data points.**
  - The plot is one tab stop, using roving focus.
    - Left and Right move along the x axis; Home and End go to the first and last point.
    - Up and Down move between the series at that x.
    - Donut: the arrow keys move between slices.
    - Escape hides the tooltip.
  - The focused point's accessible name holds the x value and every visible series' value, for example
    "March: Revenue 1,200; Costs 800". The tooltip shows the same content and is `aria-hidden`.
  - The focus ring uses ui's focus tokens.
  - Hover and focus open the same tooltip.
- **Data table.** A "Show data" disclosure (`button` with `aria-expanded`) renders a real `table` of the same data,
  formatted the same way: a caption, x values as row headers and one column per series. It is off by default, so a
  large series does not put thousands of cells in the DOM. A Sparkline has no table: its label holds the summary.
- **Reduced motion.**
  - Every type takes its durations from ui's motion tokens, so the reduced-motion switch of UIL-141 removes the mount
    reveal, the bar stagger, the donut sweep and tooltip movement: data appears at once.
  - A style test fails on any `transition` or `animation` in the charts CSS that uses a literal duration.
  - Each type has a test under reduced motion.
- **Text and reflow.**
  - Ticks use `--nt-text-subtle`, which is already gated at 4.5:1, with `tabular-nums`.
  - Ticks drop out before they collide (a minimum gap of 8px).
  - The legend wraps.
  - Charts pass the 320px reflow and zoom stories (UIL-124).
- **States.**
  - **Loading:** a skeleton series uses ui's Skeleton sweep. Axes and tooltip are hidden, and a polite live region says
    "Loading chart", then the title once the data is in.
  - **Empty:** ui's EmptyState sits inside the plot area.
  - **Error:** the same slot shows an error message and a retry action.

### 5. Look (from the research, §7)

- **Axes and grid:**
  - no axis lines and no tick lines;
  - a horizontal grid only, dashed `3 3`, in `--nt-border` at half strength.
- **Marks:**
  - lines 1.5px;
  - area fills from the series colour at 10% down to 0%;
  - bars with a `--nt-radius-sm` radius.
- **Tooltip:** the Popover surface, with values right-aligned in tabular numbers.
- **Motion:**
  - one mount reveal at `--nt-duration-slower`;
  - bars grow with a `--nt-motion-stagger` delay between them, capped at 400ms in total;
  - nothing loops, and there is no glow.

### 6. First types and order

1. Sparkline, needed by the dashboard block.
2. Line, which also builds the cartesian frame and the interaction layer.
3. Area, Bar (grouped, stacked, horizontal) and Donut.

Heatmap and Radial come next. Sankey and Radar wait for demand.

### Consequences

- More code is ours: axes, stacking and sizing. In exchange, the bundle is about 6× smaller than Recharts, the
  Sparkline renders on the server, and no third-party API enters our contract.
- `ui` gains chart colour tokens in a minor (ADR-008), with `chartPalette` and `chartHue`. `contrast.test.ts` gains an
  `oklch()` parser and a colour-vision gate. The research's relative-colour formula is replaced by the generator.
- A new repository and package need CI, release, site and monorepo wiring.
- Chart animation waits for motion v2 (UIL-141). Until then, charts render without animation, which is the
  reduced-motion behaviour anyway. The empty state waits for EmptyState (UIL-144), and loading waits for Skeleton
  (UIL-91).

## ADR-023 — Motion v2: reduced motion drops movement and keeps fades

- **Context:** `--nt-motion-reduce: 0` zeroed every duration, so under `prefers-reduced-motion` nothing faded either.
  Fades are not vestibular triggers, and they help show what changed. Exits mirrored entrances, every button pressed by
  the same half pixel, and loops carried literal durations. Research: [research/anti-slop-references.md](research/anti-slop-references.md) §6.
- **Decision:**
  - Themes set six foundation tokens (`--nt-motion-distance`, `--nt-motion-scale-enter`, `--nt-motion-scale-exit`,
    `--nt-motion-blur`, `--nt-motion-stagger`, `--nt-press-scale`). Components read the semantic tokens resolved from
    them, which include the motion scale and the reduced-motion factor.
  - **Visible change under reduced motion:** movement, scale, blur and stagger go to nothing; opacity keeps running at
    the fast duration through `--nt-duration-enter` and `--nt-duration-exit`. The existing steps (`--nt-duration-fast`
    to `--nt-duration-slower`) stay at 0, so movement and colour changes built on them, ours or an application's, are
    still instant.
  - Loops have their own tokens (`--nt-duration-spin`, `-pulse`, `-blink`), which ignore `--nt-motion-scale`: at 0 an
    indeterminate bar would freeze and read as a value. Each component picks a calmer loop under reduced motion.
  - A button presses by its size: 0.97, 0.985 at full width, 0.96 for icon buttons, 1 on a trigger that opens a layer. An
    `::after` keeps the resting hit area while pressed; without it Chromium drops clicks made on the edge.
  - `styles.test.ts` rejects `transition: all` (also implied), literal durations and literal curves in component CSS.
- **Consequences:** Avatar and Checkbox fade under reduced motion. Popover, Tooltip and Dialog keep their previous motion
  until the overlay work (UIL-37, UIL-40) lands; their asymmetric exits follow in their own task. Charts (ADR-022)
  should read `--nt-stagger`, which honours reduced motion, rather than `--nt-motion-stagger`.
