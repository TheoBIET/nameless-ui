# Known issues

Open problems that are not yet tasks, or that a release ships with knowingly. Remove an entry when it is fixed.

| Since | Area | Issue              | Workaround |
| ----- | ---- | ------------------ | ---------- |
| —     | —    | Nothing known yet. | —          |

## Lessons imported from sibling projects

Problems met in a larger application, recorded so this library avoids them by design:

- **Unverified accessibility checklists** drift from reality → a11y checks run in CI (Storybook a11y addon, contrast
  tests on every theme), not in a document.
- **Complex focus-ring logic** (modality providers, halo workarounds) → `:focus-visible` only, one `--nl-focus-ring`
  token set, outline-based so transitions never clip it.
- **Misleading icon names** (a "copy" icon drawing a link, a social logo named "X") → names describe the glyph,
  brand marks live in a separate category.
- **`backdrop-filter` blur on large grids froze WebKit** in CI → blur-based themes (Glass) are postponed and must
  ship with a reduced-transparency fallback.
- **Mixed styling systems** (utility classes plus CSS modules plus dead configs) → one styling model, see ADR-002.
