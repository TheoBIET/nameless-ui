import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, type ComponentProps } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from './breadcrumb.tsx';

function Trail(props: ComponentProps<typeof Breadcrumb>) {
  return (
    <Breadcrumb {...props}>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbEllipsis />
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/settings">Settings</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Billing</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

describe('Breadcrumb', () => {
  it('is a navigation landmark named "Breadcrumb" holding an ordered list', () => {
    render(<Trail />);
    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(nav).toHaveClass('nt-breadcrumb');
    const list = within(nav).getByRole('list');
    expect(list.tagName).toBe('OL');
    expect(list).toHaveClass('nt-breadcrumb-list');
  });

  it('takes a translated landmark name', () => {
    render(<Trail aria-label="Fil d’Ariane" />);
    expect(screen.getByRole('navigation', { name: 'Fil d’Ariane' })).toBeInTheDocument();
  });

  it('counts only the steps as list items: separators are presentational and hidden', () => {
    const { container } = render(<Trail />);
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    const separators = container.querySelectorAll('.nt-breadcrumb-separator');
    expect(separators).toHaveLength(3);
    for (const separator of separators) {
      expect(separator.tagName).toBe('LI');
      expect(separator).toHaveAttribute('role', 'presentation');
      expect(separator).toHaveAttribute('aria-hidden', 'true');
      expect(separator.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    }
  });

  it('renders ancestor links and marks the current page', () => {
    render(<Trail />);
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Settings' })).toHaveClass('nt-breadcrumb-link');
    const page = screen.getByText('Billing');
    expect(page.tagName).toBe('SPAN');
    expect(page).toHaveAttribute('aria-current', 'page');
    expect(page).toHaveClass('nt-breadcrumb-page');
    expect(screen.queryByRole('link', { name: 'Billing' })).not.toBeInTheDocument();
  });

  it('reads the ellipsis label in place of the hidden dots', () => {
    const { container } = render(<Trail />);
    const ellipsis = container.querySelector('.nt-breadcrumb-ellipsis');
    expect(ellipsis).toHaveTextContent('More pages');
    expect(ellipsis?.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('translates the ellipsis label', () => {
    render(<BreadcrumbEllipsis label="Plus de pages" />);
    expect(screen.getByText('Plus de pages')).toBeInTheDocument();
  });

  it('accepts a custom separator', () => {
    const { container } = render(
      <ol>
        <BreadcrumbSeparator>/</BreadcrumbSeparator>
      </ol>,
    );
    const separator = container.querySelector('.nt-breadcrumb-separator');
    expect(separator).toHaveTextContent('/');
    expect(separator?.querySelector('svg')).toBeNull();
  });

  it('moves between links with Tab and skips the current page and the separators', async () => {
    const user = userEvent.setup();
    render(<Trail />);
    await user.tab();
    expect(screen.getByRole('link', { name: 'Home' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('link', { name: 'Settings' })).toHaveFocus();
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it('renders a router link with asChild, keeping the link styles and child props', () => {
    function RouterLink({ to, ...props }: ComponentProps<'a'> & { to: string }) {
      return <a {...props} href={to} data-router="" />;
    }
    render(
      <BreadcrumbLink asChild className="extra">
        <RouterLink to="/docs">Docs</RouterLink>
      </BreadcrumbLink>,
    );
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).toHaveAttribute('href', '/docs');
    expect(link).toHaveAttribute('data-router');
    expect(link).toHaveClass('nt-breadcrumb-link', 'extra');
  });

  it('can keep the current page a link with asChild', () => {
    render(
      <BreadcrumbPage asChild>
        <a href="/billing">Billing</a>
      </BreadcrumbPage>,
    );
    const link = screen.getByRole('link', { name: 'Billing' });
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link).toHaveClass('nt-breadcrumb-page');
  });

  it('merges className and passes native attributes through on every part', () => {
    render(
      <Breadcrumb className="a" id="crumbs">
        <BreadcrumbList className="b" data-testid="list">
          <BreadcrumbItem className="c" data-testid="item">
            <BreadcrumbPage className="d">Here</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );
    expect(screen.getByRole('navigation')).toHaveAttribute('id', 'crumbs');
    expect(screen.getByRole('navigation')).toHaveClass('nt-breadcrumb', 'a');
    expect(screen.getByTestId('list')).toHaveClass('nt-breadcrumb-list', 'b');
    expect(screen.getByTestId('item')).toHaveClass('nt-breadcrumb-item', 'c');
    expect(screen.getByText('Here')).toHaveClass('nt-breadcrumb-page', 'd');
  });

  it('forwards refs to the DOM nodes', () => {
    const nav = createRef<HTMLElement>();
    const list = createRef<HTMLOListElement>();
    const item = createRef<HTMLLIElement>();
    const link = createRef<HTMLAnchorElement>();
    const page = createRef<HTMLSpanElement>();
    const separator = createRef<HTMLLIElement>();
    const ellipsis = createRef<HTMLSpanElement>();
    render(
      <Breadcrumb ref={nav}>
        <BreadcrumbList ref={list}>
          <BreadcrumbItem ref={item}>
            <BreadcrumbLink ref={link} href="/">
              Home
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator ref={separator} />
          <BreadcrumbItem>
            <BreadcrumbEllipsis ref={ellipsis} />
          </BreadcrumbItem>
          <BreadcrumbItem>
            <BreadcrumbPage ref={page}>Here</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );
    expect(nav.current?.tagName).toBe('NAV');
    expect(list.current).toBeInstanceOf(HTMLOListElement);
    expect(item.current).toBeInstanceOf(HTMLLIElement);
    expect(link.current).toBeInstanceOf(HTMLAnchorElement);
    expect(separator.current).toBeInstanceOf(HTMLLIElement);
    expect(ellipsis.current).toBeInstanceOf(HTMLSpanElement);
    expect(page.current).toBeInstanceOf(HTMLSpanElement);
  });

  it('renders on the server', () => {
    const html = renderToString(<Trail />);
    expect(html).toContain('<nav aria-label="Breadcrumb" class="nt-breadcrumb">');
    expect(html).toContain('aria-current="page"');
    expect(html).toContain('role="presentation"');
    expect(html).toContain('More pages');
  });
});
