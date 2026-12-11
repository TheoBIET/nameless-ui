import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { HEADING_SIZE_BY_LEVEL, Heading, type HeadingLevel } from './heading.tsx';

describe('Heading', () => {
  it('renders an <h2> sized 3xl by default', () => {
    render(<Heading>Settings</Heading>);
    const heading = screen.getByRole('heading', { level: 2, name: 'Settings' });
    expect(heading).toHaveClass('nt-heading');
    expect(heading).toHaveAttribute('data-level', '2');
    expect(heading).toHaveAttribute('data-size', '3xl');
    expect(heading).not.toHaveAttribute('data-weight');
    expect(heading).not.toHaveAttribute('data-tone');
  });

  it.each([1, 2, 3, 4, 5, 6] as const)('renders level %i with its default size', (level: HeadingLevel) => {
    render(<Heading level={level}>Title</Heading>);
    const heading = screen.getByRole('heading', { level, name: 'Title' });
    expect(heading.tagName).toBe(`H${level}`);
    expect(heading).toHaveAttribute('data-size', HEADING_SIZE_BY_LEVEL[level]);
  });

  it('keeps the level when the size is set', () => {
    render(
      <Heading level={1} size="md">
        Small h1
      </Heading>,
    );
    const heading = screen.getByRole('heading', { level: 1, name: 'Small h1' });
    expect(heading).toHaveAttribute('data-size', 'md');
  });

  it('falls back to level 2 for an out-of-range level', () => {
    render(<Heading level={7 as HeadingLevel}>Odd</Heading>);
    const heading = screen.getByRole('heading', { level: 2, name: 'Odd' });
    expect(heading).toHaveAttribute('data-level', '2');
  });

  it('exposes weight and tone, and merges className', () => {
    render(
      <Heading weight="bold" tone="primary" className="custom">
        Toned
      </Heading>,
    );
    const heading = screen.getByRole('heading', { name: 'Toned' });
    expect(heading).toHaveAttribute('data-weight', 'bold');
    expect(heading).toHaveAttribute('data-tone', 'primary');
    expect(heading).toHaveClass('nt-heading', 'custom');
  });

  it('truncates or clamps', () => {
    render(
      <>
        <Heading truncate>One line</Heading>
        <Heading lineClamp={2} truncate>
          Two lines
        </Heading>
      </>,
    );
    expect(screen.getByRole('heading', { name: 'One line' })).toHaveAttribute('data-truncate', '');
    const clamped = screen.getByRole('heading', { name: 'Two lines' });
    expect(clamped).toHaveAttribute('data-line-clamp', '');
    expect(clamped).not.toHaveAttribute('data-truncate');
    expect(clamped.style.getPropertyValue('--nt-heading-line-clamp')).toBe('2');
  });

  it('lets the child carry the semantics with asChild', () => {
    render(
      <Heading asChild level={4} size="xl">
        <h3 id="billing">Billing</h3>
      </Heading>,
    );
    const heading = screen.getByRole('heading', { level: 3, name: 'Billing' });
    expect(heading).toHaveClass('nt-heading');
    expect(heading).toHaveAttribute('id', 'billing');
    expect(heading).toHaveAttribute('data-size', 'xl');
  });

  it('forwards the ref to the heading element', () => {
    const ref = createRef<HTMLHeadingElement>();
    render(<Heading ref={ref}>Ref</Heading>);
    expect(ref.current).toBeInstanceOf(HTMLHeadingElement);
    expect(ref.current?.tagName).toBe('H2');
  });

  it('renders on the server', () => {
    const html = renderToString(
      <Heading level={1} size="2xl">
        Welcome
      </Heading>,
    );
    expect(html).toContain('<h1 class="nt-heading"');
    expect(html).toContain('data-size="2xl"');
  });
});
