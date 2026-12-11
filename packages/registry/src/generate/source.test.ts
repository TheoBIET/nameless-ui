import type { ComponentMeta } from '../types.ts';
import {
  declaredProps,
  exportedValueNames,
  importSpecifiers,
  type ModuleReader,
  packageName,
  resolveImport,
} from './source.ts';
import { checkProps } from './validate.ts';

describe('importSpecifiers', () => {
  it('finds imports, side-effect imports and re-exports, ignoring comments', () => {
    const source = `
      import type { A } from 'react';
      import { Slot } from '../../primitives/slot/slot.tsx';
      import './x.css';
      export { b } from './b.ts';
      // import { nope } from './nope.ts';
      /* import { nope2 } from './nope2.ts'; */
    `;
    expect(importSpecifiers(source)).toEqual(['react', '../../primitives/slot/slot.tsx', './x.css', './b.ts']);
  });
});

describe('resolveImport', () => {
  it('ignores peers and node builtins, names npm packages', () => {
    expect(resolveImport('/a/b.ts', 'react')).toEqual({ kind: 'ignored' });
    expect(resolveImport('/a/b.ts', 'node:fs')).toEqual({ kind: 'ignored' });
    expect(resolveImport('/a/b.ts', '@floating-ui/dom')).toEqual({ kind: 'package', name: '@floating-ui/dom' });
    expect(resolveImport('/a/b.ts', '../utils/cx.ts')).toEqual({ kind: 'file', path: '/utils/cx.ts' });
    expect(packageName('lodash/get')).toBe('lodash');
  });
});

describe('exportedValueNames', () => {
  it('keeps values, drops types, follows renames and export *', () => {
    const index = `
      export { Dialog, DialogTrigger as Trigger } from './dialog.tsx';
      export type { DialogProps } from './dialog.tsx';
      export { type Other, Value } from './other.ts';
      export * from './extra.ts';
      export function helper() {}
    `;
    const names = exportedValueNames(index, () => 'export const Extra = 1;');
    expect([...names].sort()).toEqual(['Dialog', 'Extra', 'Trigger', 'Value', 'helper']);
  });
});

describe('declaredProps', () => {
  const source = `
    interface BaseProps { open?: boolean | undefined; onOpenChange?: (open: boolean) => void; }
    export interface DialogProps extends ComponentProps<'div'>, BaseProps {
      /** doc */
      modal?: boolean;
      render: (state: { a: string; b: number }) => ReactNode;
      'data-x'?: string;
    }
    export type TabsProps = Omit<ComponentProps<'div'>, 'dir'> & BaseProps & {
      orientation?: 'horizontal' | 'vertical';
    };
  `;

  it('reads interface members including local heritage', () => {
    expect([...(declaredProps(source, 'DialogProps') ?? [])].sort()).toEqual(
      ['data-x', 'modal', 'onOpenChange', 'open', 'render'].sort(),
    );
  });

  it('reads intersection type aliases', () => {
    expect([...(declaredProps(source, 'TabsProps') ?? [])].sort()).toEqual(['onOpenChange', 'open', 'orientation']);
  });

  it('follows imported types and applies Omit', () => {
    const button = `export interface ButtonProps extends ComponentProps<'button'> {\n  variant?: string;\n  startIcon?: ReactNode;\n  loading?: boolean;\n}`;
    const iconButton = [
      "import { Button, type ButtonProps as BaseProps } from '../button/button.tsx';",
      "type Label = { 'aria-label': string } | { 'aria-labelledby': string };",
      "export type IconButtonProps = Omit<BaseProps, 'startIcon' | 'aria-label'> & Label;",
    ].join('\n');
    const read: ModuleReader = (specifier) =>
      specifier === '../button/button.tsx' ? { content: button, read: () => undefined } : undefined;
    expect([...(declaredProps(iconButton, 'IconButtonProps', new Set(), read) ?? [])].sort()).toEqual([
      'aria-label',
      'aria-labelledby',
      'loading',
      'variant',
    ]);
  });

  it('returns undefined when nothing is declared', () => {
    expect(declaredProps(source, 'NopeProps')).toBeUndefined();
  });
});

describe('checkProps (props drift)', () => {
  const meta = (names: string[]) =>
    ({
      slug: 'dialog',
      parts: [
        {
          name: 'Dialog',
          element: 'div',
          description: '',
          props: names.map((name) => ({ name, type: 'x', description: '' })),
        },
      ],
    }) as unknown as ComponentMeta;
  const sources = [{ path: 'dialog.tsx', content: 'export interface DialogProps { modal?: boolean; open?: boolean }' }];

  it('accepts documented props that exist', () => {
    const problems: string[] = [];
    checkProps(meta(['modal', 'open']), sources, problems);
    expect(problems).toEqual([]);
  });

  it('reports a documented prop missing from the props type', () => {
    const problems: string[] = [];
    checkProps(meta(['modal', 'ghost']), sources, problems);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatch(/`ghost` of `Dialog` does not exist on `DialogProps`/);
  });

  it('falls back to a word search when the part has no props declaration', () => {
    const problems: string[] = [];
    checkProps(meta(['value']), [{ path: 'x.tsx', content: 'function Dialog({ value }) {}' }], problems);
    checkProps(meta(['missing']), [{ path: 'x.tsx', content: 'function Dialog() {}' }], problems);
    expect(problems).toHaveLength(1);
  });
});
