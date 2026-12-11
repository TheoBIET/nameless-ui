import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardLink, CardTitle } from './card.tsx';

function Example() {
  return (
    <Card data-testid="card">
      <CardHeader data-testid="header">
        <CardTitle>
          <CardLink href="/projects/atlas">Atlas</CardLink>
        </CardTitle>
        <CardDescription>Design system migration.</CardDescription>
      </CardHeader>
      <CardContent data-testid="content">12 open tasks</CardContent>
      <CardFooter data-testid="footer">
        <button type="button">Archive</button>
      </CardFooter>
    </Card>
  );
}

describe('Card', () => {
  it('renders each part as its element with its class', () => {
    render(<Example />);
    expect(screen.getByTestId('card').tagName).toBe('DIV');
    expect(screen.getByTestId('card')).toHaveClass('nt-card');
    expect(screen.getByTestId('header')).toHaveClass('nt-card-header');
    expect(screen.getByRole('heading', { level: 3, name: 'Atlas' })).toHaveClass('nt-card-title');
    expect(screen.getByText('Design system migration.').tagName).toBe('P');
    expect(screen.getByText('Design system migration.')).toHaveClass('nt-card-description');
    expect(screen.getByTestId('content')).toHaveClass('nt-card-content');
    expect(screen.getByTestId('footer')).toHaveClass('nt-card-footer');
  });

  it('has no role and is not focusable', () => {
    render(<Example />);
    const card = screen.getByTestId('card');
    expect(card).not.toHaveAttribute('role');
    expect(card).not.toHaveAttribute('tabindex');
  });

  it('exposes variant and size as data attributes with defaults', () => {
    const { rerender } = render(<Card data-testid="card" />);
    expect(screen.getByTestId('card')).toHaveAttribute('data-variant', 'outline');
    expect(screen.getByTestId('card')).toHaveAttribute('data-size', 'md');
    rerender(<Card data-testid="card" variant="elevated" size="sm" />);
    expect(screen.getByTestId('card')).toHaveAttribute('data-variant', 'elevated');
    expect(screen.getByTestId('card')).toHaveAttribute('data-size', 'sm');
  });

  it('merges className and passes native attributes through', () => {
    render(
      <Card className="custom" id="plan" aria-labelledby="plan-title">
        <CardTitle id="plan-title" className="title">
          Team
        </CardTitle>
      </Card>,
    );
    const title = screen.getByRole('heading', { name: 'Team' });
    expect(title).toHaveClass('nt-card-title', 'title');
    expect(title.parentElement).toHaveClass('nt-card', 'custom');
    expect(title.parentElement).toHaveAttribute('id', 'plan');
  });

  it('renders every part as its child with asChild', () => {
    render(
      <Card asChild variant="filled">
        <article aria-label="Atlas project">
          <CardHeader asChild>
            <header>
              <CardTitle asChild>
                <h2>
                  <CardLink asChild>
                    <a href="/atlas">Atlas</a>
                  </CardLink>
                </h2>
              </CardTitle>
              <CardDescription asChild>
                <div>Migration</div>
              </CardDescription>
            </header>
          </CardHeader>
          <CardContent asChild>
            <ul>
              <li>Task</li>
            </ul>
          </CardContent>
          <CardFooter asChild>
            <footer>Updated today</footer>
          </CardFooter>
        </article>
      </Card>,
    );
    const article = screen.getByRole('article', { name: 'Atlas project' });
    expect(article).toHaveClass('nt-card');
    expect(article).toHaveAttribute('data-variant', 'filled');
    expect(article.querySelector('header')).toHaveClass('nt-card-header');
    expect(screen.getByRole('heading', { level: 2, name: 'Atlas' })).toHaveClass('nt-card-title');
    expect(screen.getByRole('link', { name: 'Atlas' })).toHaveClass('nt-card-link');
    expect(screen.getByText('Migration').tagName).toBe('DIV');
    expect(screen.getByRole('list')).toHaveClass('nt-card-content');
    expect(screen.getByText('Updated today').tagName).toBe('FOOTER');
    expect(screen.getByText('Updated today')).toHaveClass('nt-card-footer');
  });

  it('forwards refs to the DOM nodes', () => {
    const refs = {
      card: createRef<HTMLDivElement>(),
      header: createRef<HTMLDivElement>(),
      title: createRef<HTMLHeadingElement>(),
      description: createRef<HTMLParagraphElement>(),
      content: createRef<HTMLDivElement>(),
      footer: createRef<HTMLDivElement>(),
      link: createRef<HTMLAnchorElement>(),
    };
    render(
      <Card ref={refs.card}>
        <CardHeader ref={refs.header}>
          <CardTitle ref={refs.title}>
            <CardLink ref={refs.link} href="#a">
              A
            </CardLink>
          </CardTitle>
          <CardDescription ref={refs.description}>B</CardDescription>
        </CardHeader>
        <CardContent ref={refs.content}>C</CardContent>
        <CardFooter ref={refs.footer}>D</CardFooter>
      </Card>,
    );
    expect(refs.card.current).toBeInstanceOf(HTMLDivElement);
    expect(refs.header.current).toBeInstanceOf(HTMLDivElement);
    expect(refs.title.current).toBeInstanceOf(HTMLHeadingElement);
    expect(refs.description.current).toBeInstanceOf(HTMLParagraphElement);
    expect(refs.content.current).toBeInstanceOf(HTMLDivElement);
    expect(refs.footer.current).toBeInstanceOf(HTMLDivElement);
    expect(refs.link.current).toBeInstanceOf(HTMLAnchorElement);
  });

  describe('interactive card', () => {
    it('names the link with its own text, not the whole card', () => {
      render(<Example />);
      const link = screen.getByRole('link');
      expect(link).toHaveAccessibleName('Atlas');
      expect(link).toHaveAttribute('href', '/projects/atlas');
      expect(link.closest('.nt-card')).toBe(screen.getByTestId('card'));
    });

    it('nests no interactive element inside the link', () => {
      render(<Example />);
      const link = screen.getByRole('link');
      expect(link.querySelector('a, button, input, select, textarea, [tabindex]')).toBeNull();
      expect(screen.getByRole('button', { name: 'Archive' }).closest('a')).toBeNull();
    });

    it('keeps the link and the other actions as separate tab stops, in order', async () => {
      const user = userEvent.setup();
      render(
        <>
          <button type="button">Before</button>
          <Example />
        </>,
      );
      screen.getByRole('button', { name: 'Before' }).focus();
      await user.tab();
      expect(screen.getByRole('link', { name: 'Atlas' })).toHaveFocus();
      await user.tab();
      expect(screen.getByRole('button', { name: 'Archive' })).toHaveFocus();
    });

    it('lets the user handlers of the link run', async () => {
      const user = userEvent.setup();
      const clicks: string[] = [];
      render(
        <Card>
          <CardTitle>
            <CardLink
              href="#atlas"
              onClick={(event) => {
                event.preventDefault();
                clicks.push('link');
              }}
            >
              Atlas
            </CardLink>
          </CardTitle>
        </Card>,
      );
      await user.click(screen.getByRole('link', { name: 'Atlas' }));
      expect(clicks).toEqual(['link']);
    });
  });

  it('renders on the server', () => {
    const html = renderToString(<Example />);
    expect(html).toContain('class="nt-card"');
    expect(html).toContain('data-variant="outline"');
    expect(html).toContain('<h3 class="nt-card-title">');
    expect(html).toContain('<a href="/projects/atlas" class="nt-card-link">Atlas</a>');
  });

  it('stays server-safe: no "use client" directive', () => {
    const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'card.tsx'), 'utf8');
    expect(source).not.toMatch(/^\s*['"]use client['"]/);
  });
});
