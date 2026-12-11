---
'@getnothing/ui': minor
---

New component: **Tooltip** — `<Tooltip content="Save">{trigger}</Tooltip>` plus the compound `TooltipProvider`, `TooltipRoot`, `TooltipTrigger`, `TooltipContent` and `TooltipArrow`. Opens on hover after a delay (600 ms, shared and skipped across tooltips by the provider) and immediately on keyboard focus, never from touch; closes on Escape, blur, click and pointer leave, with a grace area so the pointer can move onto the content. `role="tooltip"`, `aria-describedby` on the trigger only while open, `aria-label` override, collision-aware placement, enter / exit animations from `data-state` and `data-side` on the motion tokens, `--nt-z-tooltip`. Headless parts ship as `TooltipPrimitive` (`Provider`, `Root`, `Trigger`, `Portal`, `Content`, `Arrow`). Fixes `PopperArrow` on the `top` side, which was drawn over the content instead of below it.
