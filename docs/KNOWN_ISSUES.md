# Known issues

Open problems that are not yet tasks, or that a release ships with knowingly. Remove an entry when it is fixed.

| Since  | Area   | Issue                                                                                                                       | Workaround                                                                                                          |
| ------ | ------ | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| 0.19.3 | Feed   | Before hydration, server-rendered articles have no tab stop and no `aria-labelledby` / `aria-describedby` (set by effects). | Hydrate the feed; to name articles in static HTML, pass `aria-labelledby` and `aria-describedby` yourself.          |
| 0.12.0 | Card   | The stretched hit area of a `CardLink` covers the card's text: it cannot be selected with the pointer.                      | Keep text users copy outside interactive cards, or lift it with `position: relative; z-index: 1`.                   |
| Since  | Area   | Issue                                                                                                                       | Workaround                                                                                                          |
| ------ | ------ | --------------------------------------------------------------------------------------------------------------------------  | ------------------------------------------------------------------------------------------------------------------- |
| 0.20.0 | Tokens | Chart colours are generated at build time: overriding `--nt-primary` in CSS does not recolour `--nt-chart-*` (ADR-022 §3).  | Generate them for the new accent with `chartPalette()` from `@getnothing/ui/tokens` and set them with the override. |
| 0.12.0 | Card   | The stretched hit area of a `CardLink` covers the card's text: it cannot be selected with the pointer.                      | Keep text users copy outside interactive cards, or lift it with `position: relative; z-index: 1`.                   |

## Lessons imported from sibling projects

Problems met in a larger application, recorded so this library avoids them by design:

- **Unverified accessibility checklists** drift from reality → a11y checks run in CI (Storybook a11y addon, contrast
  tests on every theme), not in a document.
- **Complex focus-ring logic** (modality providers, halo workarounds) → `:focus-visible` only, one `--nt-focus-ring`
  token set, outline-based so transitions never clip it.
- **Misleading icon names** (a "copy" icon drawing a link, a social logo named "X") → names describe the glyph,
  brand marks live in a separate category.
- **`backdrop-filter` blur on large grids froze WebKit** in CI → blur-based themes (Glass) are postponed and must
  ship with a reduced-transparency fallback.
- **Mixed styling systems** (utility classes plus CSS modules plus dead configs) → one styling model, see ADR-002.
