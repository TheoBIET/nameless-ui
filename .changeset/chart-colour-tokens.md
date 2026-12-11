---
'@getnothing/ui': minor
---

Add chart colour tokens: `--nt-chart-1` to `--nt-chart-5` for series and `--nt-chart-sequential-1` to `-5` for a one-hue ramp, generated for every theme from `--nt-primary` and checked in CI for 3:1 on the surfaces and for distinct series under protanopia, deuteranopia and tritanopia. `chartPalette({ anchor, hue, surfaces })` in `@getnothing/ui/tokens` generates them for a custom accent, and `ThemeDefinition.chartHue` seeds the palette of a theme whose accent is grey.
