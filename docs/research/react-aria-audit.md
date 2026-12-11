# Nothing UI vs React Aria — accessibility audit

- **Our code:** `/Users/thbiet/Development/getnothing/packages/ui/src` (paths below are relative to it).
- **Reference:** React Spectrum shallow clone at `/tmp/react-spectrum-src`. The `packages/@react-aria/*` packages
  are now thin re-export shims; the real implementation is in `packages/react-aria/src/<area>/…` (paths below are
  relative to that folder, `RAC/` = `packages/react-aria-components/src/`). Used only as reference. No code was copied.
- **Method:** for each behaviour React Aria (RA) implements, I read our implementation before listing it. Severity
  is the impact on the people affected. Ranking is severity × reach. "Verify" marks claims about screen reader or
  browser behaviour that a manual AT test must confirm before we ship a fix.

---

## Ranked findings

### 1. Touch dismissal on `pointerdown`: page scrolls close overlays, and a tap on the backdrop "ghost-clicks" the page — HIGH

- **Who:** every touch user (iOS Safari, Android Chrome), plus pen. Right- and middle-click mouse users, to a lesser degree.
- **What RA does:** `interactions/useInteractOutside.ts`: an outside interaction _starts_ on `pointerdown` and only
  dismisses on the following `click` (it uses `click`, not `pointerup`, because of an Android Chrome bug). A touch
  that turns into a scroll fires `pointercancel` and no click, so nothing closes. `isValidEvent` also ignores
  `button > 0`, targets that are no longer in the document, and targets inside top-layer elements such as toasts.
- **What we do:** `primitives/dismissable-layer/dismissable-layer.tsx:106-116,129-131` dismisses on a capture-phase
  `pointerdown`, whatever the pointer type or button.
  - On touch, putting a finger on the page to scroll closes any open non-modal Popover or Tooltip.
  - On a modal Dialog, the tap's `pointerdown` closes it at once. The overlay turns `pointer-events: none` when closed
    (`primitives/dialog/dialog.tsx:170`). Because `disableOutsidePointerEvents={context.open}` re-runs the layer
    effect (`dialog.tsx:241`, `dismissable-layer.tsx:94`), the body becomes interactive again right away. The
    synthetic `click` that follows the tap is then hit-tested on the page under the finger, which activates whatever
    button or link sits behind the backdrop.
  - In a non-modal Popover, a right- or middle-click outside closes it. The Dialog already filters right-click
    (`dialog.tsx:253`); the Popover and Tooltip do not.
- **Change:** `dismissable-layer.tsx`.
  - For `pointerType === 'touch'` (or for every pointer type, as RA does), record the outside `pointerdown` and only
    dismiss on the next `click` whose target is also outside (one `{ once: true, capture: true }` listener). Cancel
    on `pointercancel`.
  - Ignore `event.button !== 0` in the layer itself, rather than in each consumer.
  - Add a test with `pointerType: 'touch'` and a scroll (`pointercancel`).
- **New util:** no.

### 2. Tooltip opens on focus that does not come from the keyboard (focus restore, window refocus) — HIGH

- **Who:** mouse and touch users, and screen-magnifier users. A tooltip appears on its own and covers content.
- **What RA does:** `tooltip/useTooltipTrigger.ts` `onFocus` opens only `if (isFocusVisible())`.
  `interactions/useFocusVisible.ts` tracks the modality and ignores the focus event a browser fires when the window
  or tab regains focus (`hasBlurredWindowRecently`). Hover opens only when the modality is `pointer`, which avoids
  re-opening after an element that covered the trigger goes away.
- **What we do:** `primitives/tooltip/tooltip.tsx:290-293` opens on any focus unless a pointer is down on the trigger
  itself. So:
  - When a Dialog or Popover is closed with the mouse, focus returns to the trigger (`dialog.tsx:242-247`,
    `popover.tsx:211-215`). If that trigger has a `Tooltip` — the very common IconButton + Tooltip + Dialog pattern —
    the tooltip pops open.
  - Switching back to the browser tab has the same effect.
- **Change:** in `TooltipTrigger` `onFocus`, open only when `event.currentTarget.matches(':focus-visible')` (wrap it
  in try/catch for old engines). Browsers already apply their keyboard / programmatic-focus heuristic there, which
  fits ADR "`:focus-visible` only, no modality provider". Add tests: open, then close a Dialog with the mouse → no
  tooltip; close with Escape → tooltip allowed. Check jsdom's `:focus-visible` matching; the test may have to mock
  `matches`.
- **New util:** no.

### 3. `aria-modal="true"` on the Dialog while nested overlays portal to `<body>`, outside the modal subtree — HIGH (verify)

- **Who:** screen reader users (VoiceOver + Safari for sure, and Chromium-based browsers that prune content outside
  an active `aria-modal`) who open a Popover, a future Select listbox or Menu, or a Tooltip from inside a modal Dialog.
- **What RA does:** `dialog/useDialog.ts` deliberately does **not** set `aria-modal`. The comment cites WebKit bug 211934. Modality comes from `ariaHideOutside` alone. Nested non-modal overlays call `keepVisible()`
  (`overlays/ariaHideOutside.ts`, `overlays/usePopover.ts`) so the parent modal does not hide them.
- **What we do:**
  - `primitives/dialog/dialog.tsx:239` sets `aria-modal`.
  - `PopoverPortal` and `TooltipPortal` default to `document.body` (`primitives/portal/portal.tsx:19`). A popover
    opened from inside a dialog therefore becomes a sibling of the dialog, outside the `aria-modal` element. Browsers
    that honour `aria-modal` may expose that popover as inert or invisible while focus is inside it.
  - `hideOthers` already does the real hiding (`dialog.tsx:232`), so `aria-modal` adds risk without adding coverage.
  - No test covers a Popover inside a Dialog (`primitives/__tests__/layers.test.tsx`).
- **Change:** first add a story and a manual test (VoiceOver macOS/iOS, NVDA + Chrome) with a Popover inside a
  Dialog. Then either:
  - (a) drop `aria-modal` and rely on `hideOthers` / `inert` (RA's choice), or
  - (b) have `DialogContent` provide a portal-container context, so that nested overlays portal inside the dialog
    subtree by default. This needs care with `overflow: auto` and transforms during the enter animation.

  Option (a) is simpler. Document the decision in DECISIONS.md.

- **New util:** no for (a). For (b), a small `PortalContainerContext` in `primitives/portal`.

### 4. Direction defaults to LTR and is _written_ as `dir="ltr"`, overriding an inherited `dir="rtl"` — HIGH for RTL locales

- **Who:** Arabic, Hebrew, Persian and Urdu users on a page that sets `<html dir="rtl">` without wrapping the app in
  our `DirectionProvider`.
- **What RA does:** the direction comes from the locale (`i18n/I18nProvider.tsx`, `i18n/useDefaultLocale.ts`, which
  falls back to `navigator.language`) and drives the keyboard delegates (`tabs/useTabList.ts:73`,
  `tabs/TabsKeyboardDelegate.ts`). It never forces a `dir` attribute onto the DOM.
- **What we do:**
  - `utils/direction.tsx:14-17` returns `'ltr'` when nothing is set.
  - `primitives/tabs/tabs.tsx:81` and `primitives/roving-focus/roving-focus.tsx:94` then render `dir={direction}`.
  - Result: on an RTL page, Tabs (and every future roving group, such as a toolbar or radio group) switch their
    subtree to LTR, which breaks bidi text, alignment and logical CSS. The Left/Right arrow keys are also inverted.
- **Change:**
  - `useDirection` returns `undefined` when neither a prop nor a context value is set.
  - Render `dir` only when it was given explicitly.
  - In key handlers, resolve the effective direction from the DOM: `getComputedStyle(event.currentTarget).direction`,
    or `closest('[dir]')`.
  - Add a test with `<div dir="rtl">` and no provider.
- **New util:** no. Change `direction.tsx` to add `getDirection(element)`.

### 5. IME composition is ignored: Escape, Tab, arrows and typeahead act while the user is composing — MEDIUM-HIGH

- **Who:** Chinese, Japanese and Korean users, and anyone using an IME. This is a large population.
- **What RA does:** `interactions/useKeyboard.ts` skips shortcuts when `e.nativeEvent.isComposing`, which covers the
  overlay Escape handling in `overlays/useOverlay.ts`. `focus/FocusScope.tsx:377,718` skip Tab while composing.
- **What we do:** none of our key handlers checks composition (`grep isComposing` finds nothing). The worst case is
  `dismissable-layer.tsx:96-104`: pressing Escape to cancel an IME candidate in an input inside a Dialog closes the
  dialog, and the typed data is lost. Also affected:
  - `focus-scope.tsx:133-151` (Tab)
  - `roving-focus.tsx:151-169` (arrows)
  - `tabs.tsx:137-139` (Enter/Space)
  - `utils/use-typeahead.ts`
- **Change:** add an early `if (event.isComposing || event.keyCode === 229) return;` in each handler. Better, add a
  shared `isComposing(event)` helper in `utils/`. Add a test that fires Escape with `isComposing: true`.
- **New util:** a trivial helper.

### 6. Shadow DOM: event retargeting breaks dismissal, the focus trap and aria-hiding — MEDIUM (severe impact, limited reach)

- **Who:** consumers who render into a shadow root. This is supported on paper: tokens target `:host`, and
  `Portal`/`container` accept a `DocumentFragment`. Typical cases are embeddable widgets and web-component hosts.
- **What RA does:** it is shadow-aware everywhere.
  - `utils/shadowdom/DOMFunctions.ts` provides `nodeContains`, `getActiveElement` and `getEventTarget`, using
    `composedPath()[0]`.
  - `interactions/useInteractOutside.ts` checks `event.composedPath().includes(ref.current)`.
  - `overlays/ariaHideOutside.ts` walks the tree with a shadow tree walker and observes the enclosing shadow roots.
- **What we do:** our document-level listeners see the _host_ as the event target.
  - `dismissable-layer.tsx:107-108,119-120`: every pointer down _inside_ a dialog or popover rendered in a shadow root
    counts as outside, so the overlay closes.
  - `focus-scope.tsx:83-85`: a focusin inside the scope also looks outside, so the trap pulls focus back.
  - `utils/hide-others.ts:12`: `parentElement` stops at the shadow root, so the host that contains the dialog gets
    `aria-hidden`.
  - `utils/tabbable.ts:42`: `document.activeElement` is the host, so `focusElement` reports a failure.
- **Change:** add `utils/dom.ts` with `getEventTarget(e)` (`composedPath()[0]`), `contains(parent, child)` (which
  crosses hosts) and `getActiveElement(doc)` (which descends through `shadowRoot.activeElement`). Use them in the
  four files above. Add one test that portals into `attachShadow({ mode: 'open' })`.
- **New util:** yes, a small DOM helper module (no dependency).

### 7. No dismiss control for touch screen reader users in Popover and Dialog — MEDIUM

- **Who:** VoiceOver iOS and TalkBack users. They have no Escape key, and with a modal the outside is aria-hidden, so
  they cannot "tap outside" either.
- **What RA does:** `overlays/DismissButton.tsx` is a visually hidden `<button tabIndex={-1}>`, labelled "Dismiss"
  (localized), that closes the overlay. `RAC/Popover.tsx:378-382` puts one at the start (modal popovers) and one at
  the end of every popover. `RAC/Modal.tsx:438` adds one to dismissable modals. Swipe navigation reaches it;
  keyboard Tab does not.
- **What we do:** nothing. `primitives/popover/popover.tsx:308` and `primitives/dialog/dialog.tsx:372-380` render
  only the consumer's children. The styled `DialogContent` (`components/dialog/dialog.tsx:61-81`) has no built-in
  close button, and `PopoverClose` is optional.
- **Change:** render `<VisuallyHidden asChild><button type="button" tabIndex={-1} aria-label={dismissLabel}
  onClick={close} /></VisuallyHidden>`:
  - at both ends of `PopoverContentImpl`;
  - in `DialogContentImpl`, at least while the dialog is dismissable.

  Add a `dismissLabel` prop, English default `'Dismiss'`, since there is no i18n layer yet. Exclude these buttons
  from `getTabbables`: `tabIndex -1` already does that. Make sure the first-focus logic skips them.

- **New util:** no. It reuses `VisuallyHidden`. A future Select and Menu reuse the same buttons.

### 8. Outside content is hidden with `aria-hidden` + `body { pointer-events: none }`, not `inert`, and late content is never hidden — MEDIUM

- **Who:** screen reader and keyboard users while a modal is open, and anyone using find-in-page or text selection.
- **What RA does:** `overlays/ariaHideOutside.ts` with `shouldUseInert: true`, called from
  `overlays/useModalOverlay.ts:92` and `overlays/usePopover.ts:137`. On top of that:
  - a `MutationObserver` hides nodes added to the page after the modal opened;
  - `keepVisible()` exempts nested overlays;
  - live-announcer and "top-layer" nodes (such as toasts) always stay visible.
- **What we do:**
  - `utils/hide-others.ts:1-42` only sets `aria-hidden`, and its doc comment says elements added later are left
    untouched.
  - `dismissable-layer.tsx:35-44` blocks the pointer through `pointer-events: none` on `<body>`. Any element that sets
    `pointer-events: auto` escapes that block, as do third-party widgets.
  - The focus trap compensates for focus, but find-in-page and text selection still reach the background.
  - `aria-hidden` subtrees that contain focusable elements trip axe `aria-hidden-focus`.
  - A chat widget or toast injected after open stays fully reachable.
- **Change:** `hideOthers(targets, { inert: true })`:
  - set `inert` where it is supported, with an `aria-hidden` fallback;
  - add a `MutationObserver` on `body` that hides new top-level nodes;
  - add a `keepVisible(node)` registry that nested non-modal overlays call when they portal (Popover, Tooltip, future
    Select listbox), plus a marker attribute for the future announcer and toasts.

  With `inert` in place, keep `pointer-events: none` only as a fallback. Coordinate with finding 3.

- **New util:** no. It extends `hide-others.ts`.

### 9. Native constraint validation never reaches `Field` — MEDIUM

- **Who:** screen reader users (native validation bubbles are announced unevenly and vanish after a few seconds;
  WCAG 3.3.1), and low-vision users (the bubble is transient and positioned by the browser).
- **What RA does:** `form/useFormValidation.ts`.
  - In `validationBehavior: 'native'` it listens to `invalid`, `preventDefault`s the browser bubble, and stores
    `validationMessage` and `ValidityState`.
  - It shows the message in the field's error element, linked through `aria-describedby`.
  - It focuses only the _first_ invalid control of the form.
  - It clears the error on `change` and on form `reset`, but ignores React's automatic reset after a server action.
  - It mirrors custom errors through `setCustomValidity`.
- **What we do:**
  - `components/field/field.tsx:62-115`: `invalid` comes only from props.
  - `required`, `type="email"` and `pattern` failures on `Input` (`components/input/input.tsx:82-93`), and `required`
    on Checkbox and Switch (through `utils/bubble-input.tsx`), produce only the browser bubble. `FieldError` stays
    hidden and `aria-invalid` stays unset.
- **Change:** add an opt-in `validationBehavior="native"` on `Field`.
  - Use a capture-phase `invalid` listener on the field wrapper, because `invalid` does not bubble.
  - Hold internal `invalid` / `message` state, and render the message in `FieldError` when no children are given.
  - Clear it on `input`/`change` once `validity.valid` is true, and reset it on form `reset`.
  - Focus the first invalid control.

  Keep the `invalid` prop as the controlled override.

- **New util:** yes, a `useNativeValidation(controlRef)` hook in `utils/`.

### 10. `FieldError` live region is filled one animation frame after it is inserted — MEDIUM (verify)

- **Who:** VoiceOver (Safari) users, and possibly NVDA/JAWS when the accessibility tree updates slowly.
- **What RA does:**
  - `live-announcer/LiveAnnouncer.tsx` keeps its live regions mounted for the page's lifetime. When it inserts them
    for the first time, it waits 100 ms before the first message: the comment says that shorter delays were not
    announced consistently in Safari.
  - For field errors, RA relies on `aria-describedby` plus moving focus to the first invalid field (see finding 9). It
    does not use a live region per field.
- **What we do:** `components/field/field.tsx:158-171` mounts an empty `aria-live="polite"` paragraph and fills it on
  the next `requestAnimationFrame` (about 16 ms). That is likely too soon for the region to be registered. When
  several fields become invalid on submit, every region announces, and the queue becomes noisy.
- **Change:** keep the live region element mounted for the field's whole lifetime: empty and unreferenced while
  valid, added to `aria-describedby` only when it has content. Alternatively, route announcements through the shared
  announcer (finding 11). Skip the announcement when the error appears as the result of a submit that moves focus to
  the field, since the description will be read anyway.
- **New util:** optional (the shared announcer).

### 11. `Button loading` gives no screen reader feedback — MEDIUM

- **Who:** VoiceOver, NVDA and JAWS users who activate a button that then shows `loading`. `aria-busy` on a button is
  not announced by these screen readers.
- **What RA does:** `RAC/Button.tsx:144-164`.
  - While pending, `aria-labelledby` becomes `"<button id> <progress id>"`, so the progress bar's label joins the name.
  - When the pending state starts or ends _while the button is focused_, RA calls `announce({'aria-labelledby': …},
    'assertive')`.
- **What we do:** `components/button/button.tsx:53-83` sets `aria-busy` and `aria-disabled`, and the spinner is
  `aria-hidden`. Nothing is announced. Implicit form submission is already blocked, because the synthetic click is
  `preventDefault`ed (`button.tsx:57-62`), so that part is fine.
- **Change:** add a `loadingLabel` prop (default `'Loading'`), rendered as visually hidden text while loading. When
  `loading` toggles while `document.activeElement === button`, call a shared `announce()`.
- **New util:** yes, a **live announcer** in `utils/announce.ts`.
  - Vanilla DOM: a container prepended to `body` with `polite` and `assertive` logs.
  - A 100 ms delay on first insertion; messages removed after a timeout.
  - A marker attribute that `hideOthers` must skip. The container itself carries no `aria-live` (its children do), so
    the current `[aria-live]` skip in `hide-others.ts:22` would not catch it.

  It is also needed by a future Select or Combobox, Toast and Table sort.

### 12. Scroll lock is weak on iOS Safari, and the padding compensation shifts fixed elements — MEDIUM-LOW

- **Who:** iOS Safari users of modal Dialogs or Popovers, especially with the on-screen keyboard open; and pages with
  fixed headers on desktop.
- **What RA does:** `overlays/usePreventScroll.ts`.
  - Standard browsers: `overflow: hidden` on `<html>`, plus `scrollbar-gutter: stable` when supported (it also works
    for fixed elements). It falls back to padding otherwise.
  - iOS WebKit: it prevents `touchmove` outside scrollable areas, injects `overscroll-behavior: contain`, allows
    pinch-zoom and text-selection drags, and overrides `focus()` so that focusing an input does not scroll the page
    behind the keyboard.
- **What we do:** `utils/scroll-lock.ts:8-23` sets `overflow: hidden` and `padding-right` on `<body>` only. On iOS
  the page can still scroll when the keyboard is open, or when the toolbars are collapsed. Fixed elements still jump
  by the width of the scrollbar. Our dialog CSS already has `overscroll-behavior: contain` and `dvh`, which is good.
- **Change:** in `scroll-lock.ts`:
  - lock `document.documentElement`;
  - prefer `scrollbar-gutter: stable` to padding;
  - on iOS WebKit, add a non-passive `touchmove` guard that allows nested scrollables, two-finger gestures and range
    inputs.

  Skip RA's `focus()` prototype override; it is invasive.

- **New util:** no.

### 13. VoiceOver iOS does not land in a newly opened dialog — MEDIUM-LOW (verify)

- **Who:** VoiceOver users on iOS.
- **What RA does:**
  - `dialog/useDialog.ts` focuses the dialog, then 500 ms later, if focus is still on the dialog or has fallen to the
    body, blurs it and focuses it again, so that VoiceOver moves its cursor and announces the dialog.
  - `interactions/focusSafely.ts` waits for running transitions before it focuses, when the modality is virtual
    (otherwise iOS scrolls the page).
- **What we do:** `primitives/focus-scope/focus-scope.tsx:109-121` focuses the first tabbable element at once, in an
  effect, while the enter animation (`transform`) is still running.
- **Change:** after the mount auto-focus, schedule a one-shot check about 500 ms later: if `activeElement` is still
  the element we focused (or the body), blur it and focus it again. Our dismissal is `focusin`-based and the trap
  ignores a `null` `relatedTarget`, so the blur is harmless. Optionally, wait for `animationend` before the first
  focus.
- **New util:** no.

### 14. A non-modal Popover loops Tab inside itself instead of continuing the page's tab order — MEDIUM-LOW

- **Who:** keyboard users. The only way out of a _non-modal_ popover is Escape, which is unexpected (WCAG 2.1.2 only
  tolerates this if users are told).
- **What RA does:** `focus/FocusScope.tsx:700-777`, the restore-focus scope's Tab handler. Tabbing past either edge
  of a portaled scope moves focus to the element after (or before) the node that was focused when the scope opened,
  in document order. The popover then closes on blur.
- **What we do:** `primitives/popover/popover.tsx:292-297` always passes `loop` to `FocusScope`. The test
  "closes when focus leaves (non-modal) and loops Tab inside" encodes this behaviour.
- **Change:** add a `FocusScope` mode (for example `tabOutTo="trigger-order"`) for non-modal popovers. At the edges,
  take `getTabbables(document.body)`, find the restore target, step past every element inside the scope, and focus
  the next one. Focus moving outside then dismisses the popover.
- **New util:** no.

### 15. Every TabsContent panel is a tab stop, even when it starts with focusable content — LOW-MEDIUM

- **Who:** keyboard users, who meet an extra Tab stop in each tab panel.
- **What RA does:** `tabs/useTabPanel.ts` uses `focus/useHasTabbableChild.ts` (a `MutationObserver` on child list
  and `tabIndex`/`disabled`). The panel gets `tabIndex={0}` only when it contains nothing tabbable. This is the APG
  recommendation.
- **What we do:** `primitives/tabs/tabs.tsx:193` always sets `tabIndex={0}`.
- **Change:** in a layout effect, compute `getTabbables(panel).length === 0` and keep it updated with a
  `MutationObserver`. Keep `0` on the server.
- **New util:** no.

### 16. `aria-haspopup="dialog"` on Dialog and Popover triggers — LOW (verify)

- **Who:** JAWS and NVDA users (some versions announce it as a menu or submenu), and VoiceOver ("pop-up button").
- **What RA does:** `overlays/useOverlayTrigger.ts` sets `aria-haspopup` only for `menu` and `listbox`. The comment:
  "screen readers often announce it as a menu even for other values".
- **What we do:** `primitives/dialog/dialog.tsx:115` and `primitives/popover/popover.tsx:124`.
- **Change:** test with JAWS and NVDA, and drop the attribute if they still mis-announce it. Keep `aria-expanded`
  and `aria-controls`.
- **New util:** no.

### 17. Tabs select only on `mousedown`, `keydown` or focus, never on `click` — LOW

- **Who:** anything that produces a click without a mousedown: `element.click()`, some voice-control and automation
  paths, a `<label>` pointing at a tab. Manual activation mode only, since automatic mode selects on focus.
- **What RA does:** `useTab` → `useSelectableItem` → `usePress` treats "virtual" clicks (`utils/isVirtualEvent.ts`:
  `detail === 0`, empty `pointerType`, TalkBack quirks) as presses.
- **What we do:** `primitives/tabs/tabs.tsx:131-144`. There is no `onClick`.
- **Change:** add an idempotent `onClick` that selects when the tab is not disabled and not already selected.
- **New util:** no.

### 18. Typeahead is not locale-aware — LOW now, MEDIUM once Select ships

- **Who:** users typing in languages with accents or special casing ("e" should match "École"; Turkish dotted İ).
- **What RA does:**
  - `selection/useTypeSelect.ts` and `ListKeyboardDelegate.getKeyForSearch` compare with
    `Intl.Collator(locale, {usage: 'search', sensitivity: 'base'})` (`i18n/useCollator.ts`).
  - Space continues a search that is already in progress.
  - Keys longer than one character are accepted when they are not named keys.
  - The search resets when nothing matches, and starts from the focused item, falling back to the top.
- **What we do:** `utils/use-typeahead.ts:17-33` uses `toLowerCase().startsWith`, drops any `key.length !== 1`, never
  resets when nothing matches, and does not handle Space.
- **Change:** take an optional collator, or a `locale` option with a default `Intl.Collator(undefined, …)`. Treat
  Space as part of an ongoing search, reset when nothing matches, and accept non-ASCII multi-unit keys. See also the
  Select section.
- **New util:** no.

### 19. `VisuallyHidden` relies on the deprecated `clip` — LOW

- **What RA does:** `visually-hidden/VisuallyHidden.tsx` adds `clipPath: 'inset(50%)'`. It also has an
  `isFocusable` variant that reveals the element on focus (skip links).
- **What we do:** `primitives/visually-hidden/visually-hidden.tsx:6-17` uses `clip: rect(0,0,0,0)` only.
- **Change:** add `clipPath: 'inset(50%)'`. Optionally add a `focusable` prop for skip links.
- **New util:** no.

### 20. Smaller robustness gaps — LOW

- **Android Chrome + TalkBack focus-containment loop.** `focus/FocusScope.tsx:444-452` skips re-focusing on Android
  Chrome when the modality is virtual, because of Chromium issue 384844019: the TalkBack cursor gets stuck. Our trap
  (`focus-scope.tsx:81-93`) always pulls focus back. It needs modality detection; track the bug for now.
- **Radio groups in focus traps.** `getTabbables` (`utils/tabbable.ts:26-35`) treats every radio as tabbable, so
  looping can land on an unchecked radio. RA's `isTabbableRadio` (`FocusScope.tsx:319-350`) keeps only the checked
  one, or the first one when none is checked. `isHidden` also calls `getComputedStyle` for each ancestor of each
  candidate, which gets costly in large dialogs.
- **Missing-label dev warnings.** RA warns when a field or control has no label (`label/useLabel.ts`), and when a
  dialog has no title. We warn only for Dialog (`dialog.tsx:336-345`). Add the same check to `PopoverContent`
  (`role="dialog"` without a name) and to unlabelled `Input`, `Checkbox` and `Switch` in development.

---

## Already as good as React Aria, or better

- **Forced colors.** Every component has a `@media (forced-colors: active)` block with system colours. Focus rings
  are outline-based (`--nt-focus-ring`), so forced colours keep them. RA leaves styling to consumers.
- **Reduced motion.** Motion tokens fall to 0 (`tokens/tokens.css:183`), and `Presence` does not wait for
  zero-duration exit animations (`presence.tsx:19-24`).
- **Hover on touch.** Hover styles sit behind `@media (hover: hover)`, and the tooltip ignores
  `pointerType === 'touch'`. RA gets the same result in JavaScript (`useHover` ignores emulated mouse events).
- **Focus visibility.** We use native `:focus-visible`, which is SSR-safe and patches no prototypes. RA overrides
  `HTMLElement.prototype.focus` to track modality. Finding 2 shows the one place where behaviour, not styling, needs
  the modality, and `:focus-visible` covers it.
- **Layer stack.**
  - Escape closes the top layer first, and nested layers mount in the right order.
  - A right-click or Ctrl+click on a modal backdrop does not close it.
  - Dismissal on focus leaving is `focusin`-based, so focus that falls to `<body>` (tab switch, VoiceOver + Chrome)
    does not close an overlay. RA needs an explicit `relatedTarget === null` guard for this.
- **Checkbox and Switch in forms.** `BubbleInput` gives `FormData`, `required`, `reset`, native `click`, `input` and
  `change` dispatch, and validation focus forwarding to the visible control. This matches RA's hidden native input;
  our form-reset handling is more explicit.
- **Tooltip.** Grace-area polygon, shared skip-delay provider, never opens from touch, closes when the trigger
  scrolls away, `aria-label` override with visually hidden text, `aria-describedby` merged with an `asChild` child's
  own value, and present only while open (RA does the same).
- **Field wiring.** `aria-describedby` lists only ids that are mounted. The required asterisk uses CSS alt text
  (`content: ' *' / ''`), so it is not read. The label guards against text selection on double-click.
- **Button.** `focusableWhenDisabled` (soft disable with `aria-disabled`). `loading` blocks implicit form submission
  through `preventDefault` on the synthetic click; RA switches `type` to `button` instead.
- **Dialog.** Error in development when there is no accessible name. `aria-describedby` only when a description
  exists. `overscroll-behavior: contain`, `dvh` units and safe-area padding in the CSS.
- **hideOthers.** It is ref-counted, restores `aria-hidden` values that existed before, and skips `[aria-live]` and
  `script/style/template`.
- **Popper.** CSS variables for available size, anchor size and transform origin. `hideWhenDetached`.

---

## For Select (listbox / select-only combobox)

What RA does (`select/useSelect.ts`, `select/HiddenSelect.tsx`, `menu/useMenuTrigger.ts`, `listbox/useOption.ts`,
`selection/*`, `RAC/Select.tsx` + `RAC/Popover.tsx`), and what our primitives lack:

1. **Real DOM focus in a listbox, not `aria-activedescendant`.** RA's Select is a `button` trigger
   (`aria-haspopup="listbox"`, `aria-expanded`) that opens a _modal_ popover. Focus moves onto the `role="option"`
   elements. This avoids VoiceOver's unreliable `aria-activedescendant` support. RA's combobox, which must use
   activedescendant, adds `announce()` workarounds on Apple devices (`combobox/useComboBox.ts:410-475`). If we build
   the APG select-only combobox instead, we need the live announcer from finding 11 and those workarounds.
   **Recommendation:** use the button + listbox-in-popover model.
2. **Trigger name.** `aria-labelledby = "<valueId> <labelId>"`, so the screen reader reads both the current value and
   the label. The visible label is a `<span>`, and clicking it _focuses_ the trigger without opening it. Our
   `FieldLabel` renders `<label htmlFor>`: clicking it would click the button and open the listbox. Select needs a
   span label with `aria-labelledby`, or a `FieldLabel` mode that does that.
3. **Opening by modality.** A mouse opens on press _start_, which allows "press, drag, release on an option"
   (`shouldSelectOnPressUp`). Touch opens on press _end_, so a scroll never opens it. ArrowDown and ArrowUp open with
   focus on the first or last option (`focusStrategy`); Enter and Space open; Alt+ArrowDown also opens. A virtual
   click (from a screen reader) focuses the first option. We have no modality tracking. To stay within the
   `:focus-visible`-only ADR, decide from the opening event itself: `keydown` key, `pointerdown.pointerType`, or
   `click.detail === 0` meaning virtual. No global modality provider is needed.
4. **Closed-trigger keyboard.** Typeahead on the _closed_ trigger changes the value without opening, as a native
   `<select>` does. ArrowLeft and ArrowRight also change a single selection while closed.
5. **Typeahead** (`selection/useTypeSelect.ts`). Collator-based (`sensitivity: 'base'`), a 1 s reset, repeating the
   same character cycles through matches, Space continues an active search, the search starts after the focused item
   and wraps to the top, the search resets when nothing matches, modifier keys are ignored, and the keydown is only
   handled when its target is inside the listbox. Our `use-typeahead.ts` needs the fixes in finding 18, and each item
   needs a `textValue` for options with rich content.
6. **Listbox navigation.** Home and End go to the first and last option. PageUp and PageDown move by one _page_ of
   visible options (`ListKeyboardDelegate.getKeyPageAbove/Below`). Our `RovingFocusGroup` maps PageUp and PageDown to
   first and last (`roving-focus.tsx:108-117`), which is wrong for a listbox. Disabled options get `aria-disabled`
   and are skipped (we already skip them). Groups are `role="group"` with `aria-labelledby` pointing at the heading.
   The mouse moves focus on hover (`shouldFocusOnHover`).
7. **Scroll the focused option into view inside the listbox only.** `focusWithoutScrolling` plus
   `scrollIntoViewport({containingElement})` keep the page from scrolling, which matters while the page is
   scroll-locked. Our `focusElement` uses `preventScroll: true` (good), but nothing scrolls the listbox afterwards.
   This needs a small `scrollIntoViewWithin(container, el)` util.
8. **Popover chrome.** Visually hidden DismissButtons at both ends (finding 7). Outside content hidden with `inert`
   (finding 8). Scroll lock (finding 12). Popover width = trigger width (we already expose
   `--nt-popper-anchor-width`). Focus returns to the trigger after a selection or a dismissal. The trigger's `onBlur`
   does not fire while the list is open, so form libraries do not mark the field as touched too early. Touch-safe
   outside dismissal (finding 1).
9. **Forms and autofill** (`select/HiddenSelect.tsx`). A _visually hidden_ (not `display: none`) native `<select>`
   with `aria-hidden` and `tabIndex={-1}`, inside a `<label>`. Safari autofill needs the select to be rendered, and
   Firefox needs the label. An autofill `change` updates the state. For `required`, a hidden
   `<input type="text">` (not `type="hidden"`) blocks submission, and large collections use a plain input. Our
   `BubbleInput` only handles `type="checkbox"`: Select needs a `BubbleSelect` sibling with the same `reset`, focus
   forwarding and change-dispatch logic.
10. **Validation.** `invalid` focuses the trigger and shows the error. This depends on finding 9's
    `useNativeValidation` working with a non-input control (validity read from the hidden select).
11. **IME and portal events.** Ignore keys while composing (finding 5). Ignore React keydown events that bubble
    through a portal from nested content (RA's `useKeyboard` checks `nodeContains(currentTarget, target)`).
12. **On-screen keyboard.** RA defers revealing the popover until the virtual keyboard has settled
    (`utils/runAfterKeyboard.ts`, `RAC/Popover.tsx:356`), which avoids a layout jump when the trigger had opened the
    keyboard. This is minor for a select-only trigger.
13. **RTL** (finding 4) and **shadow DOM** (finding 6) apply as well, because Select builds on the same roving,
    layer and focus code.

**New shared pieces Select would need:** a live announcer (only for the combobox variant), `BubbleSelect`, a
collator-aware typeahead, `scrollIntoViewWithin`, a modality-from-event helper, and the
`keepVisible`/`inert`-capable `hideOthers`.
