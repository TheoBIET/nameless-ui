# How other libraries break and deprecate

Background for [ADR-020](../DECISIONS.md). Facts gathered on 2026-12-11 from the sources linked; what could not be
verified is marked so. None of the three libraries publishes a deprecation window (how long before removal).

## Radix UI

- Each primitive has its own semver version (`@radix-ui/react-dialog` 1.x, `@radix-ui/react-select` 2.x,
  `@radix-ui/react-form` 0.x); the umbrella `radix-ui` package pins them. In July 2022 every primitive moved to 1.0.0
  to "follow semantic versioning strictly" ([releases](https://www.radix-ui.com/primitives/docs/overview/releases)).
- Renamed parts, CSS custom properties and `data-*` values are tagged **[Breaking]**: Accordion 0.0.16 renamed
  `Accordion.Button` to `Accordion.Trigger` and `--radix-accordion-content-height`; Select 1.0.0 renamed `data-state`
  values `active|inactive` to `checked|unchecked`. No alias is mentioned ([releases](https://www.radix-ui.com/primitives/docs/overview/releases)).
- Each part's reference documents its data attributes and CSS variables in tables, with no stability statement
  ([accordion](https://www.radix-ui.com/primitives/docs/components/accordion)).
- Changelog markers: `[Breaking]`, `Major`, `Deprecate`; `IdProvider` was deprecated with runtime warnings; preview
  APIs carry an `unstable_` prefix.
- Changesets, with a `bump:check` script (`changeset status --since=main`)
  ([release process](https://github.com/radix-ui/primitives/blob/main/release-process.md)).
- Radix Themes 3.0.0 renamed CSS tokens (`--color-surface-accent` → `--accent-surface`) and removed
  `--color-page-background`, with no deprecation step mentioned
  ([Themes releases](https://www.radix-ui.com/themes/docs/overview/releases)).

## React Aria / React Spectrum

- "React Spectrum strictly follows semver": a breaking change is first a major of the individual package; the umbrella
  package takes a major every six months ([versioning](https://react-spectrum.adobe.com/react-spectrum/versioning.html)).
- Deprecation keeps the old API working with JSDoc `@deprecated`: `validationState` was deprecated for `isInvalid` in
  September 2023 ([release](https://react-spectrum.adobe.com/releases/2023-09-07.html)) and is still in the types
  ([inputs.d.ts](https://github.com/adobe/react-spectrum/blob/main/packages/@react-types/shared/src/inputs.d.ts)).
  The same release replaced `data-validation-state` with `data-invalid`; whether the old attribute was kept is
  unverified.
- Runtime warnings are inconsistent: some guarded by `process.env.NODE_ENV !== 'production'`
  ([Collection.tsx](https://github.com/adobe/react-spectrum/blob/main/packages/react-aria-components/src/Collection.tsx)),
  some unconditional.
- DOM structure and CSS are explicitly not public: `UNSAFE_className` / `UNSAFE_style` exist because "internal DOM
  structure or CSS properties" change ([styling](https://react-spectrum.adobe.com/react-spectrum/styling.html)).
  Unstable exports carry `UNSTABLE_`.
- CI builds the public type API of the branch and of the base, compares them (`compare:apis`) and posts the diff on
  the pull request ([package.json](https://github.com/adobe/react-spectrum/blob/main/package.json)). Codemods ship as
  `@react-spectrum/codemods`. Releases use Lerna, not Changesets.

## Ariakit

- Still 0.x. "Breaking changes are released as v0.x.0", usually after a soft deprecation, then deprecation warnings
  (maintainer's [gist](https://gist.github.com/diegohaz/bc07491aee61a5f2469574b38c5c1aa0), not official docs).
- Changesets in 0.x: "mark minor and patch changes as `patch` and major changes as `minor`"; the experimental
  `@ariakit/react-components` package "doesn't follow semver" and promotes stable components to `@ariakit/react`
  ([contributing](https://github.com/ariakit/ariakit/blob/main/contributing.md)).
- Only the documented selectors are "safe to use"; other attributes such as `role` "are not part of the public API and
  may change in future minor and patch releases" ([styling](https://ariakit.com/guide/styling)).
- Changelog markers: 0.4.0 has "**BREAKING** if you're depending on data attributes to carry an empty string" and
  "**BREAKING** if you haven't addressed the deprecation warnings from previous releases"
  ([CHANGELOG](https://unpkg.com/@ariakit/react@0.4.32/CHANGELOG.md)).

## shadcn/ui

- The Tailwind v4 move was "non-breaking": existing apps keep working; `toast` was deprecated for `sonner` with no
  removal date ([tailwind-v4](https://ui.shadcn.com/docs/tailwind-v4)).
- A registry item was kept as an alias: "The utils registry item still exists. It now re-exports cn", with a
  `migrate` command to clean up ([changelog](https://ui.shadcn.com/docs/changelog)).

## Changesets in 0.x

- Changesets does not special-case 0.x: a `major` changeset on `0.11.2` releases `1.0.0`
  ([increment.ts](https://github.com/changesets/changesets/blob/main/packages/assemble-release-plan/src/increment.ts)).
- Peer dependency changes can push a 0.x package to 1.0.0 unasked
  ([#794](https://github.com/changesets/changesets/issues/794), open).

## What ADR-020 takes from them

- Breaking in 0.x rides a minor, with a marker (Ariakit), because `major` means 1.0.0 (Changesets).
- Public means documented (Ariakit's selectors, React Aria's `UNSAFE_` escape hatches).
- Aliases with JSDoc `@deprecated` and dev-only warnings (React Aria), but with a removal version, which none of them
  sets.
- A committed API surface compared with the base branch in CI (React Aria's `compare:apis`).
- Markers in the changeset text, not a custom changelog generator (Radix, Ariakit).
