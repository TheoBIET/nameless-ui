# Nameless UI icons

A private build package for the Nameless UI runtime: **1,512 icons, each in six styles** (9,072 drawings).
All published artwork comes from Phosphor 2.1.1. Two incomplete supplemental candidates remain in `staging/`.
No runtime dependency; React 19 is the only peer dependency.

## Usage

Inside the workspace:

```tsx
import { GearIcon, CopyIcon, IconProvider } from '@nameless-ui/icons';

export function Toolbar() {
  return (
    <IconProvider variant="regular" size={24}>
      <button aria-label="Settings">
        <GearIcon />
      </button>
      <CopyIcon title="Copy" variant="duotone" />
    </IconProvider>
  );
}
```

The orchestrator publishes this package's output as `@theobiet/nameless-ui/icons`; the private package itself is
not released to npm. Static named imports are tree-shakable. A direct module import is also available:

```tsx
import { GearIcon } from '@nameless-ui/icons/icons/gear';
```

Every icon module contains only its own six variants. There is no global path registry in the static entry.

## API

Every per-icon component accepts native SVG props, including `ref`, events, `style`, `className`, `width` and
`height`, plus these props:

| Prop          | Type                                                  | Default / behavior                                                                                 |
| ------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `variant`     | `thin \| light \| regular \| bold \| fill \| duotone` | Nearest provider, then `regular`                                                                   |
| `size`        | `number \| string`                                    | Nearest provider, then `1em`; sets width and height                                                |
| `color`       | `string`                                              | `currentColor`; sets SVG color, all paths inherit it                                               |
| `title`       | `string`                                              | Non-empty title produces `<title>` and `role="img"`; absent/blank title means `aria-hidden="true"` |
| `strokeWidth` | Native SVG type                                       | Nearest provider; only affects explicitly stroked content                                          |
| `ref`         | `Ref<SVGSVGElement>`                                  | Goes directly to the outer SVG; React 19 plain prop                                                |

Explicit `width` / `height` override `size`. The fixed `viewBox`, `fill`, accessibility role and hidden state preserve
icon invariants. The base class is `nl-icon`; custom classes are appended. `data-variant` exposes the resolved style.
A caller-supplied `id` is forwarded, but the library never creates IDs, masks, or clip paths.

`IconProvider` accepts `variant`, `size`, `strokeWidth` and `children`. Nested providers inherit omitted defaults.
Per-icon values override the provider. `useIconContext()` returns the current defaults for custom icon components.

**Stroke width:** Phosphor uses filled outlines, not live SVG strokes. Changing `strokeWidth` does not change the
weight of these paths. Choose `variant` to change visual weight. Provider stroke width is available to custom
stroked SVG content; synthesizing extra outlines with a stroke would distort the original drawings.

Duotone opacity inherits this CSS custom property (no stylesheet import is necessary):

```css
.toolbar {
  --nl-icon-duotone-opacity: 0.35;
}
```

The secondary paths use `currentColor` with `opacity: var(--nl-icon-duotone-opacity, 0.2)`. The default is 0.2.

## Dynamic icons

```tsx
import { Icon } from '@nameless-ui/icons/dynamic';
import type { IconName } from '@nameless-ui/icons/dynamic';

const name: IconName = 'gear';
<Icon name={name} title="Settings" variant="fill" fallback={<span aria-hidden="true" />} />;
```

`dynamic.js` has literal `import()` loaders and loads only the requested icon module at runtime. Bundlers can split
those imports into separate chunks. It does carry the complete name-to-loader index; use static imports when the
name is known at build time. The static entry never imports the dynamic entry or metadata.

`fallback` defaults to `null` and is rendered through Suspense while loading. Unknown runtime names throw
`Unknown icon: <name>`; validate external names against metadata and use an error boundary for loading failures.

## Accessibility and server rendering

Put the accessible name on the button when the icon decorates an action. Use `title` for standalone meaningful
images. A non-empty title is required to expose an icon even if other ARIA props are supplied. Native ARIA attributes
are forwarded; explicit `aria-label` or `aria-labelledby` can refine the name of a titled icon.

Each generated icon calls `useIconContext`, so it carries `'use client'`, as does the provider and dynamic component.
The shared SVG renderer and types do not use hooks and stay directive-free. TypeScript preserves these boundaries.
This deliberately favors provider-driven style changes over a separate provider-free RSC-only API. Server Components
may import these client components. Ordinary React server rendering works without browser globals and is tested for
every icon and every style. No Next.js integration test is included in this private package.

Static icons work with `renderToString` and `renderToStaticMarkup`. Dynamic icons suspend: use React streaming SSR
for their resolved artwork; non-streaming renderers emit the fallback. The icons do not animate and inherit the
surrounding text color, including system colors in forced-colors mode.

## Metadata and naming

`@nameless-ui/icons/metadata.json` exports an array with `name`, `componentName`, `category`, `tags`, `source`,
`license`, and `variants`. Names are the descriptive upstream kebab-case glyph names; component names use the
upstream PascalCase plus `Icon`. Names and component names are checked for uniqueness. Source category `brands`
and logo glyphs normalize to `brand`; other categories normalize to kebab-case. Search tags retain upstream terms
and add name tokens, removing upstream release markers. No misleading aliases are introduced: `CopyIcon` draws
Phosphor's copy glyph, and `GearIcon` draws its gear.

## Build and verification

Use the repository's Node 26 and pnpm 12 toolchain:

```sh
pnpm install
pnpm --filter @nameless-ui/icons build
pnpm --filter @nameless-ui/icons test
pnpm --filter @nameless-ui/icons check-types
pnpm lint
pnpm format:check
```

The generator reads the pinned `@phosphor-icons/core@2.1.1` devDependency offline after install. It validates every
source SVG, generates `.generated/`, and emits unbundled ESM and declarations into `dist/` with TypeScript.
Build output includes metadata and third-party notices. Generated source and build output are gitignored; do not
commit them. Tests and type checks rebuild first so they also work after a clean checkout.

The suite covers all 9,072 rendered variants, unique names, complete metadata, SSR, title/decorative semantics,
refs, provider inheritance/updates, dynamic name changes and errors, deterministic regeneration, rejection of
unsupported SVG markup, staging exclusion, and a real Rolldown consumer bundle proving that one named import
retains only that icon's geometry. Rolldown is a devDependency used only for this check.

## Adding or upgrading icons

1. For a Phosphor update, pin the exact new version in `package.json` and update source provenance in the generator,
   catalog count assertion, notices, README and handoff. Inspect the upstream catalog and license changes.
2. The importer accepts the pinned release's simple path-only SVG structure. Unsupported elements, attributes,
   unexpected grids or missing variants fail the build. Extend its parser only with explicit validation and tests;
   never silently discard markup.
3. Keep the 24×24 viewBox. Phosphor paths remain mathematically identical under the exact `24 / 256 = 0.09375`
   group transform. This preserves optical size, corner design and weight without lossy coordinate rounding.
4. For a supplemental glyph, place the source SVG and versioned provenance in `staging/manifest.json`, and preserve
   its license in both notices files. Staging is never scanned by the publication generator.
5. Before promotion, draw and review **all six styles** at small and large sizes alongside Phosphor. Match grid,
   stroke logic, corner treatment and optical mass. Fill and duotone need intentional silhouettes and secondary
   layers; blindly increasing stroke width is not enough. Keep brand marks in `brand`.
6. Add a dedicated source adapter and committed curated geometry for approved additions, with the same completeness,
   metadata, normalization and render checks. Only then include them in generated exports and update counts.

## Licensing

Published glyphs and catalog metadata: Phosphor (MIT). Staging references: Lucide (ISC, with its upstream Feather
attribution) and Tabler (MIT). Complete upstream license and copyright texts are in `THIRD_PARTY_NOTICES.md`, copied
from the repository root into the package and build output. Staging SVGs are not included in `dist` or package files.
