// Headless, accessible building blocks. Unstyled: bring your own CSS, or use the styled components from the root
// entry. Behaviour follows the WAI-ARIA Authoring Practices.
export { Slot, Slottable, mergeProps } from './slot/slot.tsx';
export type { SlotProps } from './slot/slot.tsx';
export { Primitive } from './primitive/primitive.tsx';
export type { PrimitiveProps } from './primitive/primitive.tsx';
export { VisuallyHidden, VISUALLY_HIDDEN_STYLE } from './visually-hidden/visually-hidden.tsx';
export type { VisuallyHiddenProps } from './visually-hidden/visually-hidden.tsx';
export { Separator } from './separator/separator.tsx';
export type { SeparatorOrientation, SeparatorProps } from './separator/separator.tsx';
export { Portal } from './portal/portal.tsx';
export type { PortalProps } from './portal/portal.tsx';
export { LiveAnnouncer } from './live-announcer/live-announcer.tsx';
export { Presence, usePresence } from './presence/presence.tsx';
export type { PresenceProps } from './presence/presence.tsx';
export { FocusScope } from './focus-scope/focus-scope.tsx';
export type { FocusScopeAutoFocusEvent, FocusScopeProps } from './focus-scope/focus-scope.tsx';
export { DismissableLayer } from './dismissable-layer/dismissable-layer.tsx';
export type { DismissableLayerProps, DismissEvent } from './dismissable-layer/dismissable-layer.tsx';
export { RovingFocusGroup, RovingFocusItem } from './roving-focus/roving-focus.tsx';
export type { Orientation, RovingFocusGroupProps, RovingFocusItemProps } from './roving-focus/roving-focus.tsx';
export { Popper, PopperAnchor, PopperArrow, PopperContent } from './popper/popper.tsx';
export type {
  Align,
  Measurable,
  PopperAnchorProps,
  PopperArrowProps,
  PopperContentProps,
  Side,
} from './popper/popper.tsx';
export { Checkbox, CheckboxIndicator } from './checkbox/checkbox.tsx';
export type { CheckboxIndicatorProps, CheckboxProps, CheckedState } from './checkbox/checkbox.tsx';
export { Switch, SwitchThumb } from './switch/switch.tsx';
export type { SwitchProps, SwitchThumbProps } from './switch/switch.tsx';

// Headless parts of the public components, as namespaces: `<TabsPrimitive.Root>`, `<TabsPrimitive.Trigger>`…
export * as TabsPrimitive from './tabs/index.ts';

// Headless parts of the public components, as namespaces: `<TooltipPrimitive.Root>`, `<TooltipPrimitive.Content>`…
export * as TooltipPrimitive from './tooltip/index.ts';

// Headless parts of the public components, as namespaces: `<PopoverPrimitive.Root>`, `<PopoverPrimitive.Content>`…
export * as PopoverPrimitive from './popover/index.ts';

// Headless parts of the public components, as namespaces: `<DialogPrimitive.Root>`, `<DialogPrimitive.Content>`…
export * as DialogPrimitive from './dialog/index.ts';

// Headless parts of the public components, as namespaces: `<AvatarPrimitive.Root>`, `<AvatarPrimitive.Image>`…
export * as AvatarPrimitive from './avatar/index.ts';

// Headless disclosure (APG Disclosure), as a namespace: `<CollapsiblePrimitive.Root>`, `<CollapsiblePrimitive.Content>`…
export * as CollapsiblePrimitive from './collapsible/index.ts';

// Headless parts of the public components, as namespaces: `<AccordionPrimitive.Root>`, `<AccordionPrimitive.Item>`…
export * as AccordionPrimitive from './accordion/index.ts';

// Headless feed (APG Feed), as a namespace: `<FeedPrimitive.Root>`, `<FeedPrimitive.Article>`…
export * as FeedPrimitive from './feed/index.ts';

// Hooks and helpers primitives are built from, public for custom components.
export {
  ANNOUNCER_ATTRIBUTE,
  announce,
  clearAnnouncer,
  configureAnnouncer,
  mountAnnouncer,
} from '../utils/announce.ts';
export type {
  AnnounceOptions,
  AnnouncePoliteness,
  AnnouncerSettings,
  ClearAnnouncerOptions,
} from '../utils/announce.ts';
export { BubbleInput } from '../utils/bubble-input.tsx';
export type { BubbleInputProps } from '../utils/bubble-input.tsx';
export { queryCollection } from '../utils/collection.ts';
export { composeEventHandlers } from '../utils/compose-event-handlers.ts';
export { composeRefs, useComposedRefs } from '../utils/compose-refs.ts';
export { createContext } from '../utils/create-context.ts';
export { DirectionProvider, useDirection } from '../utils/direction.tsx';
export type { Direction } from '../utils/direction.tsx';
export { hideOthers } from '../utils/hide-others.ts';
export { useScrollLock } from '../utils/scroll-lock.ts';
export { focusElement, getTabbables } from '../utils/tabbable.ts';
export { useCallbackRef } from '../utils/use-callback-ref.ts';
export { useControllableState } from '../utils/use-controllable-state.ts';
export type { UseControllableStateParams } from '../utils/use-controllable-state.ts';
export { useIsomorphicLayoutEffect } from '../utils/use-isomorphic-layout-effect.ts';
export { useTypeahead } from '../utils/use-typeahead.ts';
