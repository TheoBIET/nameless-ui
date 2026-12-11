---
'@getnothing/ui': minor
---

Fix the Feed, FieldError, Meter and chart token follow-ups from review. `clearAnnouncer({ id })` drops only the unspoken messages with that id, and FieldError uses it so an error fixed before its turn in the queue is never spoken. Meter segments sit in a fill as long as the value, with gaps capped at half of it, so nothing draws past a tiny value. Feed's Ctrl+Home and Ctrl+End skip `inert` and `aria-hidden` content, so they stay inside a modal (`getTabbables` skips them everywhere). When a dialog opened from an article deletes it, focus goes to the article that took its place, and FocusScope no longer takes back a focus put somewhere else after its trigger was removed. Feed and Dialog report a missing accessible name in development only. The chart palette gate now also sweeps pale and very dark custom accents.
