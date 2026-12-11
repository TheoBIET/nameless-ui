# Icon package handoff — UIL-32

- **Published:** 1,512 icons × 6 variants = 9,072 drawings. **Staging:** 2 glyphs, no exports.
- Published source: pinned `@phosphor-icons/core@2.1.1` (MIT). Staging: Lucide 0.468.0 brain-circuit (ISC),
  Tabler 3.26.0 brand-bluesky (MIT). Full notices at root, package root and in build output.
- Private `@nameless-ui/icons`; React `^19.0.0` is its only peer, no runtime dependencies. Generated files are ignored.
- No push or PR. Work remains on `feat/icons`; the orchestrator owns integration and release.

## Runtime integration

Build the icon workspace first, then copy **all of `packages/icons/dist/`** to the published runtime's `dist/icons/`.
Preserve internal relative paths, including the nested `icons/` directory, and `'use client'` directives. Do not bundle
the catalog during this copy. Carry the package notices into the runtime distribution and merge its root notices with
any other sources. Keep runtime JavaScript side-effect-free in its `sideEffects` metadata (CSS may remain side-effectful).

Add these exports to `packages/nameless-ui/package.json`:

```json
{
  "./icons": {
    "types": "./dist/icons/index.d.ts",
    "default": "./dist/icons/index.js"
  },
  "./icons/dynamic": {
    "types": "./dist/icons/dynamic.d.ts",
    "default": "./dist/icons/dynamic.js"
  },
  "./icons/metadata.json": "./dist/icons/metadata.json",
  "./icons/*": {
    "types": "./dist/icons/icons/*.d.ts",
    "default": "./dist/icons/icons/*.js"
  }
}
```

The wildcard gives public direct imports such as `@theobiet/nameless-ui/icons/gear`. The private package uses
`@nameless-ui/icons/icons/gear`. Keep `dynamic` separate from the static entry. Static exports include per-icon
components, `IconProvider`, `useIconContext`, `iconVariants`, and their types. Dynamic exports include `Icon`,
`IconName` and `DynamicIconProps`. Metadata has the requested search fields and all six variants for each glyph.

Add a workspace build dependency/order for the runtime, wire the copy step into its build, and regenerate the root
pnpm lockfile with a normal `pnpm install` before frozen-lockfile CI. The icon engineer installed with `--lockfile=false`
and does not commit root lockfile changes under the ownership restriction. No pnpm build-script permission change is
needed: the bundle test uses Rolldown, already used by the workspace's Vite toolchain.

Add the runtime patch changeset (ADR-008), update project progress/docs, wire the site/MCP to metadata and Storybook's
style selector to `IconProvider`, then open the PR. These shared-file changes are deliberately left to the orchestrator.

## Semantics and limits

- Phosphor uses filled outlines. `variant` controls visual weight; `strokeWidth` is inherited and forwarded for
  explicitly stroked SVG content but does not reshape Phosphor's filled paths. This preserves weight coherence.
- Exact `24/256` scaling preserves upstream geometry. Every path uses inherited `currentColor`; duotone secondary
  opacity is `var(--nl-icon-duotone-opacity, 0.2)`. No generated IDs, clips or masks.
- Per-icon context hooks require client boundaries. All icons render in ordinary SSR; server components may import
  them as client components. There is no separate provider-free RSC-only API or Next.js integration test.
- Dynamic loading uses Suspense and literal imports. Streaming SSR resolves artwork; non-streaming SSR emits fallback.
- Supplemental candidates need intentional six-style drawings before promotion; no synthetic fill/duotone exports.

## Verification

Build, tests and type checking run from package scripts. Tests cover every one of the 9,072 variants, unique names,
complete metadata, accessibility, provider updates/nesting/overrides, stroke-width forwarding, refs, SSR, dynamic
loading/name errors, deterministic regeneration, strict SVG validation, staging exclusion and a real named-import
consumer bundle. The independent review found no other substantive issues; its stroke-width question is documented
and tested under the contract's “where meaningful” provision.

A minified GearIcon-only Rolldown ESM bundle with React external is **12,007 bytes / 3,482 gzip bytes**, including all
six Gear variants and shared runtime support. The named-import test proves no other icon geometry is retained.
