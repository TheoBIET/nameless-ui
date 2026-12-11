---
'@getnothing/ui': patch
---

Add a shared live announcer. `announce(message, { politeness, id })` speaks to screen readers through two visually hidden regions, polite and assertive, mounted once per document and kept visible while a modal is open. Messages are queued in order, one per second at most (`configureAnnouncer({ minInterval })`); a message with an `id` replaces a queued one with the same id; a repeated message is spoken again, and the same text within 500 ms is dropped. `clearAnnouncer()` drops the queue, `<LiveAnnouncer />` (or `mountAnnouncer()`) inserts the regions up front, and all of it is a no-op on the server. `Button` now announces `loadingLabel` (default `'Loading'`) when `loading` starts on the focused button, and its name when it ends.
