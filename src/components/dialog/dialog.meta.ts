import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'Dialog',
  slug: 'dialog',
  category: 'overlays',
  status: 'stable',
  since: '0.11.0',
  description:
    'A window over the page for a task or a decision. Modal by default: focus is trapped and restored, the page is inert and does not scroll; Escape and a click on the backdrop close it. Full screen on narrow viewports.',
  whenToUse: [
    'A short task that needs the user’s full attention: a form, a confirmation, details to review.',
    'Content that must interrupt the flow and be dealt with before going back to the page.',
  ],
  whenNotToUse: [
    'Content anchored to a control that can stay open while the user works: use a Popover.',
    'A plain hint: use a Tooltip.',
    'A non-blocking message: use a Toast or an inline Alert.',
    'Long or multi-step flows: use a page.',
  ],
  parts: [
    {
      name: 'Dialog',
      element: 'context',
      description: 'Root. Holds the open state; renders no element.',
      props: [
        { name: 'open', type: 'boolean', description: 'Open state (controlled).' },
        { name: 'defaultOpen', type: 'boolean', default: 'false', description: 'Initial open state (uncontrolled).' },
        { name: 'onOpenChange', type: '(open: boolean) => void', description: 'Called when the open state changes.' },
        {
          name: 'modal',
          type: 'boolean',
          default: 'true',
          description:
            'Trap focus, hide the rest of the page from assistive technology, block outside pointer events, lock scroll and show the backdrop. `false` keeps the page interactive; interacting outside closes the dialog.',
        },
      ],
    },
    {
      name: 'DialogTrigger',
      element: 'button',
      description: 'Opens the dialog. Unstyled: use `asChild` with a `Button` or `IconButton`.',
      props: [{ name: 'asChild', type: 'boolean', default: 'false', description: 'Render the single child instead.' }],
      dataAttributes: [{ name: 'data-state', values: 'open | closed', description: 'Open state.' }],
    },
    {
      name: 'DialogContent',
      element: 'div (role="dialog")',
      description:
        'The window and its backdrop (`.nt-dialog-overlay`), portaled to `document.body`. Centered; scrolls when taller than the viewport; full screen under 40rem.',
      props: [
        {
          name: 'size',
          type: "'sm' | 'md' | 'lg' | 'xl' | 'full'",
          default: "'md'",
          description: 'Width: 24rem, 32rem, 44rem, 56rem, or the viewport less a margin.',
        },
        {
          name: 'mobileLayout',
          type: "'fullscreen' | 'centered'",
          default: "'fullscreen'",
          description: 'Layout under 40rem: the whole screen (safe areas respected), or a centered window.',
        },
        {
          name: 'container',
          type: 'Element | null',
          description: 'Portal target (default `document.body`). Put it inside a themed scope to inherit that theme.',
        },
        { name: 'overlayClassName', type: 'string', description: 'Class of the backdrop.' },
        {
          name: 'forceMount',
          type: 'boolean',
          description:
            'Keep the content and backdrop mounted while closed, for JavaScript animation libraries that unmount them once the exit is done. While closed the content does not take focus and the backdrop lets clicks through, but the layer still catches Escape.',
        },
        {
          name: 'onOpenAutoFocus',
          type: '(event: FocusScopeAutoFocusEvent) => void',
          description: 'Before focus moves in (first tabbable element); `preventDefault()` to focus something else.',
        },
        {
          name: 'onCloseAutoFocus',
          type: '(event: FocusScopeAutoFocusEvent) => void',
          description: 'Before focus returns to the trigger; `preventDefault()` to handle it.',
        },
        {
          name: 'onEscapeKeyDown',
          type: '(event: DismissEvent<KeyboardEvent>) => void',
          description: '`preventDefault()` keeps it open.',
        },
        {
          name: 'onPointerDownOutside',
          type: '(event: DismissEvent<PointerEvent>) => void',
          description: 'A pointer down on the backdrop or outside; `preventDefault()` keeps it open.',
        },
        {
          name: 'onFocusOutside',
          type: '(event: DismissEvent<FocusEvent>) => void',
          description: 'Focus moved outside (non-modal only); `preventDefault()` keeps it open.',
        },
        {
          name: 'onInteractOutside',
          type: '(event: DismissEvent<PointerEvent | FocusEvent>) => void',
          description: 'Outside pointer down or focus; `preventDefault()` keeps it open.',
        },
      ],
      dataAttributes: [
        { name: 'data-state', values: 'open | closed', description: 'Drives the enter / exit animations.' },
        { name: 'data-size', values: 'sm | md | lg | xl | full', description: 'Width.' },
        { name: 'data-mobile-layout', values: 'fullscreen | centered', description: 'Narrow-viewport layout.' },
      ],
    },
    {
      name: 'DialogHeader',
      element: 'div',
      description: 'Groups the title and the description.',
      props: [],
    },
    {
      name: 'DialogTitle',
      element: 'h2',
      description:
        'Names the dialog (`aria-labelledby`, wired automatically). Required: wrap it in `VisuallyHidden` if it must not show.',
      props: [{ name: 'asChild', type: 'boolean', default: 'false', description: 'Render another heading level.' }],
    },
    {
      name: 'DialogDescription',
      element: 'p',
      description: 'Describes the dialog (`aria-describedby`, wired automatically). Optional.',
      props: [{ name: 'asChild', type: 'boolean', default: 'false', description: 'Render the single child instead.' }],
    },
    {
      name: 'DialogBody',
      element: 'div',
      description:
        'The main content; scrolls on its own so the header and footer stay in view. While it overflows it takes focus (`tabIndex={0}`), unless you set `tabIndex`.',
      props: [],
    },
    {
      name: 'DialogFooter',
      element: 'div',
      description:
        'The actions, aligned to the end. Under 40rem they stack full-width in reverse order: put the primary action last.',
      props: [],
    },
    {
      name: 'DialogClose',
      element: 'button',
      description: 'Closes the dialog; focus returns to the trigger. Unstyled: use `asChild` with a `Button`.',
      props: [{ name: 'asChild', type: 'boolean', default: 'false', description: 'Render the single child instead.' }],
    },
  ],
  examples: [
    {
      title: 'Basic',
      code: `<Dialog>
  <DialogTrigger asChild>
    <Button>Edit profile</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Edit profile</DialogTitle>
      <DialogDescription>Changes are visible to your team.</DialogDescription>
    </DialogHeader>
    <DialogBody>…</DialogBody>
    <DialogFooter>
      <DialogClose asChild>
        <Button variant="ghost">Cancel</Button>
      </DialogClose>
      <Button type="submit" form="profile">Save</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>`,
    },
    {
      title: 'Keep it open on outside click',
      description: 'For forms that would lose input: only Escape and the buttons close it.',
      code: `<DialogContent onPointerDownOutside={(event) => event.preventDefault()}>…</DialogContent>`,
    },
    {
      title: 'Controlled',
      code: `import { useState } from 'react';

const [open, setOpen] = useState(false);

<Dialog open={open} onOpenChange={setOpen}>…</Dialog>`,
    },
  ],
  accessibility: {
    pattern: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/',
    keyboard: [
      { keys: 'Enter / Space', description: 'On the trigger: opens the dialog.' },
      { keys: 'Tab / Shift+Tab', description: 'Moves between the tabbable elements inside, looping.' },
      { keys: 'Escape', description: 'Closes the topmost dialog and returns focus to its trigger.' },
    ],
    notes: [
      'A `DialogBody` that overflows is focusable, so its content can be scrolled with the keyboard even when it holds nothing focusable.',
      'The content is a `dialog` with `aria-modal="true"`, named by `DialogTitle` and described by `DialogDescription` (both wired automatically); a missing name logs a console error.',
      'The trigger has `aria-haspopup="dialog"`, `aria-expanded`, and `aria-controls` while open.',
      'On open, focus moves to the first tabbable element (or the window); on close it returns to the trigger, or to the element focused before opening when there is no trigger.',
      'Modal: focus is trapped, the rest of the page is hidden from assistive technology (`aria-hidden`), outside pointer events are blocked and the page does not scroll (scrollbar width compensated).',
      'Nested dialogs stack: Escape and outside clicks close only the topmost one, and focus returns step by step.',
      'A right click on the backdrop does not close the dialog; focus still returns to the trigger on close.',
      'Visible `:focus-visible` ring when the window itself is focused; forced-colors mode keeps the border.',
      'Enter / exit animations use motion tokens and are removed under reduced motion.',
    ],
  },
  tokens: [
    { name: '--nt-dialog-bg', description: 'Background.' },
    { name: '--nt-dialog-fg', description: 'Text colour.' },
    { name: '--nt-dialog-border-color', description: 'Border colour.' },
    { name: '--nt-dialog-border-width', description: 'Border width.' },
    { name: '--nt-dialog-radius', description: 'Corner radius (`--nt-radius-surface`).' },
    { name: '--nt-dialog-shadow', description: 'Elevation (`--nt-shadow-dialog`).' },
    { name: '--nt-dialog-padding', description: 'Inner padding.' },
    { name: '--nt-dialog-gap', description: 'Space between header, body and footer.' },
    { name: '--nt-dialog-width', description: 'Width, set by `size`.' },
    { name: '--nt-dialog-margin', description: 'Minimum space kept around the window.' },
    { name: '--nt-dialog-z-index', description: 'Stacking order (`--nt-z-modal`).' },
    { name: '--nt-dialog-title-size', description: 'Title font size.' },
    { name: '--nt-dialog-title-weight', description: 'Title font weight.' },
    { name: '--nt-dialog-description-color', description: 'Description colour.' },
    { name: '--nt-dialog-enter-duration', description: 'Enter animation duration.' },
    { name: '--nt-dialog-exit-duration', description: 'Exit animation duration.' },
    { name: '--nt-dialog-slide', description: 'Distance travelled by the enter animation.' },
    { name: '--nt-dialog-overlay-bg', description: 'Backdrop colour (`--nt-overlay`).' },
    {
      name: '--nt-dialog-overlay-z-index',
      description: 'Backdrop stacking order (`--nt-z-modal`, like the window: nested dialogs stack in DOM order).',
    },
    { name: '--nt-dialog-overlay-enter-duration', description: 'Backdrop fade-in duration.' },
    { name: '--nt-dialog-overlay-exit-duration', description: 'Backdrop fade-out duration.' },
  ],
  dependencies: { primitives: ['dialog'], components: [], npm: [] },
};
