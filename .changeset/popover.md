---
'@getnothing/ui': minor
---

New component: **Popover** — `Popover`, `PopoverTrigger`, `PopoverAnchor`, `PopoverContent`, `PopoverClose` and `PopoverArrow`. A `role="dialog"` panel anchored to its trigger (`aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`): focus moves in on open and returns on close, Escape, outside clicks and focus leaving dismiss it, and clicking the trigger again closes it. `modal` traps focus, hides the rest of the page from assistive technology, blocks outside pointer events and locks scroll. Surface tokens, `--nt-shadow-popover`, `--nt-radius-surface`, `--nt-z-popover`, size capped by the available space, outlined arrow, enter / exit animations on the motion tokens. Headless parts ship as `PopoverPrimitive` (`Root`, `Trigger`, `Anchor`, `Portal`, `Content`, `Close`, `Arrow`). Fixes `PopperArrow` on the `top` side, which was drawn over the content instead of below it.
