---
'@getnothing/ui': minor
---

Add StreamingText (experimental), the first component of the new `ai` category: text that grows while a response streams in. Plain paragraphs by default, or your own Markdown renderer through `render(text, { streaming })` (none is bundled). It is never a live region: `aria-busy` while streaming, an `aria-hidden` caret that stops blinking under reduced motion and disappears at the end, and `onBlock(blockText, block)` once per completed paragraph, heading, list item or closed code fence, in plain text and with code blocks reported as "Code block, N lines" (`getCodeBlockLabel` to translate), ready for `announce()`. No per-token fade, stable paragraph nodes, and the caret is never a scroll anchor. The registry, llms.txt and the docs sidebar list `ai` components on their own, and the metadata check keeps them `experimental`.
