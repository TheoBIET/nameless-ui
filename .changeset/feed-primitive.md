---
'@getnothing/ui': patch
---

Add the headless Feed primitive (WAI-ARIA APG Feed), as `FeedPrimitive` in `@getnothing/ui/primitives`: `Root` (`role="feed"`), `Article` (`<article>` with `aria-posinset` from `position` and `aria-setsize` from the root's `setSize`, `-1` when unknown), `Label` and `Description` (wired to `aria-labelledby` and `aria-describedby`). `busy` sets `aria-busy="true"` while articles are added in several DOM operations; the feed is not a live region. Page Down and Page Up move focus between articles, Ctrl+End and Ctrl+Home move to the focusable element just after or before the feed; the keys are ignored during IME composition, in text fields and with other modifiers. One article is the tab stop (roving: the one focused last, or the first, or the last with `tabStop="last"`), and when the focused element is removed, focus moves to its article or to the article that took its place. `Primitive.article` is added.
