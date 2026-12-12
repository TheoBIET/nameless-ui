---
'@getnothing/ui': minor
---

Motion v2. New theme-level tokens (`--nt-motion-distance`, `--nt-motion-scale-enter`, `--nt-motion-scale-exit`, `--nt-motion-blur`, `--nt-motion-stagger`, `--nt-press-scale`), two curves (`--nt-ease-overshoot`, `--nt-ease-drawer`) and the enter, exit, press and loop tokens components read. **Visible changes:** a pressed Button scales by its size (0.97, 0.985 at full width, 0.96 for IconButton) instead of moving half a pixel, and does not scale when it opens a layer (`aria-haspopup`, `aria-expanded`); set `--nt-button-press-scale: 1` to opt out. Under `prefers-reduced-motion`, movement still stops but fades now stay, at the fast duration (Avatar, Checkbox). The avatar image fades in over the normal duration. Under reduced motion, Spinner and the Button spinner turn 3.5 times slower than their normal speed.
