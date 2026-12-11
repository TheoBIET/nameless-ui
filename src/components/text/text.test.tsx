import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Text } from './text.tsx';

describe('Text', () => {
  it('renders an inheriting span without props', () => {
    render(<Text>Hello</Text>);
    const text = screen.getByText('Hello');
    expect(text.tagName).toBe('SPAN');
    expect(text).toHaveClass('nt-text');
    for (const attribute of ['data-size', 'data-weight', 'data-tone', 'data-truncate', 'data-line-clamp', 'style']) {
      expect(text).not.toHaveAttribute(attribute);
    }
  });

  it.each(['p', 'div'] as const)('renders a <%s> with as', (as) => {
    render(<Text as={as}>Paragraph</Text>);
    expect(screen.getByText('Paragraph').tagName).toBe(as.toUpperCase());
  });

  it('exposes size, weight and tone as data attributes and merges className', () => {
    render(
      <Text size="lg" weight="semibold" tone="muted" className="custom">
        Styled
      </Text>,
    );
    const text = screen.getByText('Styled');
    expect(text).toHaveAttribute('data-size', 'lg');
    expect(text).toHaveAttribute('data-weight', 'semibold');
    expect(text).toHaveAttribute('data-tone', 'muted');
    expect(text).toHaveClass('nt-text', 'custom');
  });

  it('truncates to one line', () => {
    render(<Text truncate>Long</Text>);
    expect(screen.getByText('Long')).toHaveAttribute('data-truncate', '');
  });

  it('clamps lines through a custom property, keeps the user style and wins over truncate', () => {
    render(
      <Text lineClamp={3} truncate style={{ maxWidth: 200 }}>
        Clamped
      </Text>,
    );
    const text = screen.getByText('Clamped');
    expect(text).toHaveAttribute('data-line-clamp', '');
    expect(text).not.toHaveAttribute('data-truncate');
    expect(text.style.getPropertyValue('--nt-typography-line-clamp')).toBe('3');
    expect(text.style.maxWidth).toBe('200px');
  });

  it('ignores a line clamp below one', () => {
    render(<Text lineClamp={0}>Free</Text>);
    expect(screen.getByText('Free')).not.toHaveAttribute('data-line-clamp');
  });

  it('renders as its child with asChild', () => {
    render(
      <Text asChild size="sm" weight="bold">
        <strong>Required</strong>
      </Text>,
    );
    const text = screen.getByText('Required');
    expect(text.tagName).toBe('STRONG');
    expect(text).toHaveClass('nt-text');
    expect(text).toHaveAttribute('data-weight', 'bold');
  });

  it('passes native attributes through', () => {
    render(
      <Text id="t" title="Full title" lang="fr">
        Bonjour
      </Text>,
    );
    const text = screen.getByTitle('Full title');
    expect(text).toHaveAttribute('id', 't');
    expect(text).toHaveAttribute('lang', 'fr');
  });

  it('forwards the ref to the rendered element', () => {
    const ref = createRef<HTMLElement>();
    render(
      <Text as="p" ref={ref}>
        Ref
      </Text>,
    );
    expect(ref.current).toBeInstanceOf(HTMLParagraphElement);
  });

  it('renders on the server', () => {
    const html = renderToString(
      <Text as="p" size="sm" tone="danger" lineClamp={2}>
        Payment failed
      </Text>,
    );
    expect(html).toContain('<p class="nt-text"');
    expect(html).toContain('data-tone="danger"');
    expect(html).toContain('--nt-typography-line-clamp:2');
  });
});
