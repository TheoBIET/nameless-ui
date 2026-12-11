import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { cleanup, render, screen } from '@testing-library/react';
import { createElement, createRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { rolldown } from 'rolldown';
import { afterEach, describe, expect, it } from 'vitest';

import { Icon } from '../dist/dynamic.js';
import * as catalog from '../dist/index.js';
import metadata from '../dist/metadata.json';

const variants = ['thin', 'light', 'regular', 'bold', 'fill', 'duotone'];
afterEach(cleanup);

describe('published catalog', () => {
  it('exports a complete, unique, searchable six-style family', () => {
    expect(metadata.length).toBe(1512);
    expect(new Set(metadata.map((icon) => icon.name)).size).toBe(metadata.length);
    expect(new Set(metadata.map((icon) => icon.componentName)).size).toBe(metadata.length);
    expect(Object.keys(catalog).filter((key) => key.endsWith('Icon'))).toHaveLength(metadata.length);
    for (const icon of metadata) {
      expect(icon.name).toMatch(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/);
      expect(icon.variants).toEqual(variants);
      expect(icon.category).toBeTruthy();
      expect(icon.tags.length).toBeGreaterThan(0);
      expect(icon.source).toBe('@phosphor-icons/core@2.1.1');
      expect(icon.license).toBe('MIT');
      if (icon.name.endsWith('-logo')) expect(icon.category).toBe('brand');
      const Component = catalog[icon.componentName as keyof typeof catalog] as typeof catalog.GearIcon;
      expect(Component).toBeTypeOf('function');
      for (const variant of catalog.iconVariants) {
        const html = renderToStaticMarkup(createElement(Component, { variant }));
        expect(html).toContain('viewBox="0 0 24 24"');
        expect(html).toContain('fill="currentColor"');
        expect(html).toContain('aria-hidden="true"');
        expect(html).toContain('<path d=');
        expect(html).not.toMatch(/\bid=|clip-path|#[\da-f]{3,8}/i);
      }
    }
  });

  it('names title-bearing icons and forwards refs and SVG props', () => {
    const ref = createRef<SVGSVGElement>();
    render(<catalog.GearIcon title="Settings" size={32} color="red" ref={ref} className="custom" data-testid="gear" />);
    const svg = screen.getByRole('img', { name: 'Settings' });
    expect(svg.getAttribute('aria-hidden')).toBeNull();
    expect(svg.getAttribute('width')).toBe('32');
    expect(svg.getAttribute('color')).toBe('red');
    expect(svg.getAttribute('class')).toBe('nl-icon custom');
    expect(ref.current).toBe(svg);
  });

  it('keeps untitled icons decorative even with conflicting accessibility props', () => {
    const { container } = render(<catalog.GearIcon role="img" aria-hidden={false} />);
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('inherits provider values, updates, and permits local and nested overrides', () => {
    const { rerender } = render(
      <catalog.IconProvider variant="bold" size={40}>
        <catalog.GearIcon title="Gear" />
      </catalog.IconProvider>,
    );
    expect(screen.getByRole('img').getAttribute('data-variant')).toBe('bold');
    expect(screen.getByRole('img').getAttribute('width')).toBe('40');
    rerender(
      <catalog.IconProvider variant="fill" size={40}>
        <catalog.IconProvider size="2em">
          <catalog.GearIcon title="Gear" />
        </catalog.IconProvider>
      </catalog.IconProvider>,
    );
    expect(screen.getByRole('img').getAttribute('data-variant')).toBe('fill');
    expect(screen.getByRole('img').getAttribute('width')).toBe('2em');
    rerender(
      <catalog.IconProvider variant="bold">
        <catalog.GearIcon title="Gear" variant="thin" size={16} />
      </catalog.IconProvider>,
    );
    expect(screen.getByRole('img').getAttribute('data-variant')).toBe('thin');
    expect(screen.getByRole('img').getAttribute('width')).toBe('16');
  });

  it('passes provider stroke width to SVG content and allows local overrides', () => {
    function CustomIcon() {
      const defaults = catalog.useIconContext();
      return (
        <svg role="img" aria-label="Custom" strokeWidth={defaults.strokeWidth}>
          <path d="M0 0L24 24" stroke="currentColor" />
        </svg>
      );
    }
    const { rerender } = render(
      <catalog.IconProvider strokeWidth={2}>
        <CustomIcon />
        <catalog.GearIcon title="Gear" />
      </catalog.IconProvider>,
    );
    expect(screen.getByRole('img', { name: 'Custom' }).getAttribute('stroke-width')).toBe('2');
    expect(screen.getByRole('img', { name: 'Gear' }).getAttribute('stroke-width')).toBe('2');
    rerender(
      <catalog.IconProvider strokeWidth={2}>
        <catalog.GearIcon title="Gear" strokeWidth={3} />
      </catalog.IconProvider>,
    );
    expect(screen.getByRole('img', { name: 'Gear' }).getAttribute('stroke-width')).toBe('3');
  });

  it('renders on the server and exposes configurable duotone opacity', () => {
    const html = renderToStaticMarkup(
      <catalog.IconProvider variant="duotone">
        <catalog.GearIcon title="Settings" />
      </catalog.IconProvider>,
    );
    expect(html).toContain('var(--nl-icon-duotone-opacity, 0.2)');
    expect(html).toContain('width="1em"');
    expect(html).toContain('<title>Settings</title>');
  });

  it('loads dynamic icons and switches names without stale artwork', async () => {
    const { rerender } = render(
      <catalog.IconProvider variant="fill">
        <Icon name="gear" title="Settings" />
      </catalog.IconProvider>,
    );
    expect((await screen.findByRole('img', { name: 'Settings' })).getAttribute('data-variant')).toBe('fill');
    rerender(<Icon name="copy" title="Copy" />);
    expect(await screen.findByRole('img', { name: 'Copy' })).toBeTruthy();
  });

  it('rejects unknown dynamic names clearly', () => {
    expect(() => render(<Icon name={'missing' as 'gear'} />)).toThrow('Unknown icon: missing');
  });

  it('retains only the requested icon in a real named-import bundle', async () => {
    const bundle = await rolldown({
      input: 'virtual-entry',
      external: ['react', 'react/jsx-runtime'],
      plugins: [
        {
          name: 'consumer-entry',
          resolveId(id) {
            if (id === 'virtual-entry') return '\0entry';
            if (id === '@nameless-ui/icons') return resolve('dist/index.js');
          },
          load(id) {
            if (id === '\0entry') return "export { GearIcon } from '@nameless-ui/icons';";
          },
        },
      ],
    });
    try {
      const { output } = await bundle.generate({ format: 'esm', minify: true });
      const chunk = output.find((file) => file.type === 'chunk')!;
      const retainedIcons = Object.entries(chunk.modules).filter(
        ([path, value]) => path.includes('/dist/icons/') && value.renderedLength > 0,
      );
      expect(retainedIcons.map(([path]) => path)).toEqual([resolve('dist/icons/gear.js')]);
      expect(chunk.code).not.toContain('import(');
      console.info(`GearIcon bundle (React external): ${Buffer.byteLength(chunk.code)} bytes`);
    } finally {
      await bundle.close();
    }
  });

  it('copies complete notices and preserves client boundaries', async () => {
    expect(await readFile('dist/THIRD_PARTY_NOTICES.md', 'utf8')).toBe(
      await readFile('THIRD_PARTY_NOTICES.md', 'utf8'),
    );
    for (const file of ['context.js', 'icons/gear.js']) {
      expect(await readFile(`dist/${file}`, 'utf8')).toMatch(/^["']use client["']/);
    }
    expect(await readFile('dist/index.js', 'utf8')).not.toContain('dynamic');
  });
});
