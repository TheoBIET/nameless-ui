import {
  Children,
  cloneElement,
  isValidElement,
  type CSSProperties,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';

import { composeRefs } from '../../utils/compose-refs.ts';
import { cx } from '../../utils/cx.ts';

type AnyProps = Record<string, unknown>;

export interface SlotProps extends HTMLAttributes<HTMLElement> {
  ref?: Ref<HTMLElement> | undefined;
  children?: ReactNode;
}

/**
 * Renders its single child element instead of its own, merging props onto it: event handlers are chained (child
 * first), `className` joined, `style` merged (child wins), refs composed. Powers every `asChild` prop.
 */
export function Slot({ children, ref, ...slotProps }: SlotProps) {
  const childrenArray = Children.toArray(children);
  const slottable = childrenArray.find(isSlottable);

  if (slottable) {
    // <Slot><Icon /><Slottable><a /></Slottable></Slot>: the Slottable's child becomes the host and keeps its siblings.
    const host = slottable.props.children;
    if (!isValidElement<AnyProps>(host)) return null;
    const siblings = childrenArray.map((child) => (child === slottable ? (host.props.children as ReactNode) : child));
    return renderSlot(cloneElement(host, undefined, siblings), slotProps, ref);
  }

  if (!isValidElement<AnyProps>(children)) {
    if (Children.count(children) > 1) Children.only(null);
    return null;
  }
  return renderSlot(children, slotProps, ref);
}

function renderSlot(child: ReactElement<AnyProps>, slotProps: AnyProps, ref: Ref<HTMLElement> | undefined) {
  const childProps = child.props;
  const childRef = childProps.ref as Ref<HTMLElement> | undefined;
  return cloneElement(child, {
    ...mergeProps(slotProps, childProps),
    ref: ref ? composeRefs(ref, childRef) : childRef,
  });
}

function isSlottable(child: unknown): child is ReactElement<{ children: ReactNode }> {
  return isValidElement(child) && child.type === Slottable;
}

/** Marks which child of a `Slot` becomes the rendered element when the slot also has other children. */
export function Slottable({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

/** Merges slot props under child props. Exported for components that clone elements themselves. */
export function mergeProps(slotProps: AnyProps, childProps: AnyProps): AnyProps {
  const merged: AnyProps = { ...slotProps };
  for (const key of Object.keys(childProps)) {
    const slotValue = slotProps[key];
    const childValue = childProps[key];
    if (/^on[A-Z]/.test(key) && typeof slotValue === 'function' && typeof childValue === 'function') {
      merged[key] = (...args: unknown[]) => {
        (childValue as (...a: unknown[]) => unknown)(...args);
        (slotValue as (...a: unknown[]) => unknown)(...args);
      };
    } else if (key === 'style') {
      merged[key] = { ...(slotValue as CSSProperties | undefined), ...(childValue as CSSProperties | undefined) };
    } else if (key === 'className') {
      merged[key] = cx(slotValue as string | undefined, childValue as string | undefined);
    } else if (childValue !== undefined) {
      merged[key] = childValue;
    }
  }
  return merged;
}
