---
'@getnothing/ui': patch
---

The package now ships its `src/` folder next to `dist/`, so source installs, Storybook and the registry read the exact code that was released. The repository is standalone: the runtime package sits at the root of `getnothing/ui`, icons are the separate `@getnothing/icons` package, and development happens in `getnothing/monorepo`.
