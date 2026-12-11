import type { ComponentProps, JSX } from 'react';

import { Slot } from '../slot/slot.tsx';

const NODES = [
  'a',
  'article',
  'button',
  'div',
  'form',
  'h2',
  'h3',
  'img',
  'input',
  'label',
  'li',
  'nav',
  'ol',
  'p',
  'span',
  'svg',
  'ul',
] as const;

type Node = (typeof NODES)[number];

export type PrimitiveProps<E extends Node> = ComponentProps<E> & {
  /** Render the single child element instead, merging props and behaviour onto it. */
  asChild?: boolean;
};

type Primitives = { [E in Node]: (props: PrimitiveProps<E>) => JSX.Element };

/**
 * `Primitive.div`, `Primitive.button`… — plain elements that support `asChild`. Every primitive part renders through
 * one of these.
 */
export const Primitive = NODES.reduce((acc, node) => {
  function PrimitiveNode({ asChild, ...props }: PrimitiveProps<typeof node>) {
    const Comp: 'div' | typeof Slot = asChild ? Slot : (node as 'div');
    return <Comp {...(props as ComponentProps<'div'>)} />;
  }
  PrimitiveNode.displayName = `Primitive.${node}`;
  (acc as Record<Node, unknown>)[node] = PrimitiveNode;
  return acc;
}, {} as Primitives);
