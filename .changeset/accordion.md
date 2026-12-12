---
'@getnothing/ui': minor
---

Add Accordion: stacked sections shown and hidden by their headings, one open at a time (`collapsible={false}` keeps one open) or several with `type="multiple"`, in `divided` and `enclosed` variants and two sizes. Triggers sit in real headings (`headingLevel`), with arrow keys, Home and End between them. Closed content stays in the page and uses `hidden="until-found"` where the browser supports it, so find-in-page and fragment links open the right item; `unmountOnClose` opts out. The height animates without measuring and not at all under reduced motion. The headless parts are `AccordionPrimitive` and, for a single section, the new `CollapsiblePrimitive`.
