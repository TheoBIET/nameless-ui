import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, type ComponentProps } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { getPaginationRange } from './pagination-range.ts';
import {
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from './pagination.tsx';

function Pages({ page, pageCount, ...props }: { page: number; pageCount: number } & ComponentProps<typeof Pagination>) {
  const href = (n: number) => `?page=${n}`;
  return (
    <Pagination {...props}>
      <PaginationList>
        <PaginationItem>
          <PaginationPrevious href={href(page - 1)} disabled={page === 1} />
        </PaginationItem>
        {getPaginationRange({ page, pageCount }).map((item) => (
          <PaginationItem key={item}>
            {typeof item === 'number' ? (
              <PaginationLink href={href(item)} current={item === page} aria-label={`Page ${item}`}>
                {item}
              </PaginationLink>
            ) : (
              <PaginationEllipsis />
            )}
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext href={href(page + 1)} disabled={page === pageCount} />
        </PaginationItem>
      </PaginationList>
    </Pagination>
  );
}

describe('Pagination', () => {
  it('is a navigation landmark named "Pagination" holding a list', () => {
    render(<Pages page={5} pageCount={10} />);
    const nav = screen.getByRole('navigation', { name: 'Pagination' });
    expect(nav).toHaveClass('nt-pagination');
    expect(nav).toHaveAttribute('data-size', 'md');
    const list = within(nav).getByRole('list');
    expect(list.tagName).toBe('UL');
    expect(within(list).getAllByRole('listitem')).toHaveLength(9);
  });

  it('takes a translated landmark name and a size', () => {
    render(<Pages page={1} pageCount={3} aria-label="Résultats" size="sm" />);
    expect(screen.getByRole('navigation', { name: 'Résultats' })).toHaveAttribute('data-size', 'sm');
  });

  it('marks the current page and keeps it a link', () => {
    render(<Pages page={5} pageCount={10} />);
    const current = screen.getByRole('link', { name: 'Page 5' });
    expect(current).toHaveAttribute('aria-current', 'page');
    expect(current).toHaveAttribute('data-current');
    expect(current).toHaveAttribute('href', '?page=5');
    const other = screen.getByRole('link', { name: 'Page 4' });
    expect(other).not.toHaveAttribute('aria-current');
    expect(other).not.toHaveAttribute('data-current');
  });

  it('renders previous and next with their visible label as the name and a hidden arrow', () => {
    render(<Pages page={5} pageCount={10} />);
    const previous = screen.getByRole('link', { name: 'Previous' });
    const next = screen.getByRole('link', { name: 'Next' });
    expect(previous).toHaveAttribute('href', '?page=4');
    expect(previous).toHaveAttribute('data-step', 'previous');
    expect(next).toHaveAttribute('href', '?page=6');
    expect(next).toHaveAttribute('data-step', 'next');
    for (const link of [previous, next]) {
      expect(link).toHaveClass('nt-pagination-link', 'nt-pagination-step');
      expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    }
  });

  it('translates the previous and next labels', () => {
    render(
      <>
        <PaginationPrevious href="?page=1">Précédent</PaginationPrevious>
        <PaginationNext href="?page=3">Suivant</PaginationNext>
      </>,
    );
    expect(screen.getByRole('link', { name: 'Précédent' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Suivant' })).toBeInTheDocument();
  });

  it('disables previous on the first page: no href, aria-disabled, out of the tab order', () => {
    render(<Pages page={1} pageCount={10} />);
    const previous = screen.getByRole('link', { name: 'Previous' });
    expect(previous).not.toHaveAttribute('href');
    expect(previous).toHaveAttribute('aria-disabled', 'true');
    expect(previous).toHaveAttribute('data-disabled');
    expect(previous).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('link', { name: 'Next' })).not.toHaveAttribute('aria-disabled');
  });

  it('disables next on the last page', () => {
    render(<Pages page={10} pageCount={10} />);
    const next = screen.getByRole('link', { name: 'Next' });
    expect(next).not.toHaveAttribute('href');
    expect(next).toHaveAttribute('aria-disabled', 'true');
  });

  it('reads the ellipsis label in place of the hidden dots', () => {
    const { container } = render(<Pages page={5} pageCount={10} />);
    const ellipses = container.querySelectorAll('.nt-pagination-ellipsis');
    expect(ellipses).toHaveLength(2);
    expect(ellipses[0]).toHaveTextContent('More pages');
    expect(ellipses[0]?.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    render(<PaginationEllipsis label="Plus de pages" />);
    expect(screen.getByText('Plus de pages')).toBeInTheDocument();
  });

  it('moves through the links with Tab, skipping a disabled one and the ellipses', async () => {
    const user = userEvent.setup();
    render(<Pages page={1} pageCount={10} />);
    await user.tab();
    expect(screen.getByRole('link', { name: 'Page 1' })).toHaveFocus();
    for (const name of ['Page 2', 'Page 3', 'Page 4', 'Page 5', 'Page 10', 'Next']) {
      await user.tab();
      expect(screen.getByRole('link', { name })).toHaveFocus();
    }
    await user.tab({ shift: true });
    expect(screen.getByRole('link', { name: 'Page 10' })).toHaveFocus();
  });

  it('renders a router link with asChild, merging the link props', () => {
    function RouterLink({ to, ...props }: ComponentProps<'a'> & { to: string }) {
      return <a {...props} href={to} data-router="" />;
    }
    render(
      <PaginationLink asChild current className="extra">
        <RouterLink to="/results?page=2">2</RouterLink>
      </PaginationLink>,
    );
    const link = screen.getByRole('link', { name: '2' });
    expect(link).toHaveAttribute('href', '/results?page=2');
    expect(link).toHaveAttribute('data-router');
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link).toHaveClass('nt-pagination-link', 'extra');
  });

  it('keeps the arrow inside the child link of previous and next with asChild', () => {
    render(
      <>
        <PaginationPrevious asChild>
          <a href="/results?page=1">Précédent</a>
        </PaginationPrevious>
        <PaginationNext asChild disabled>
          <a>Suivant</a>
        </PaginationNext>
      </>,
    );
    const previous = screen.getByRole('link', { name: 'Précédent' });
    expect(previous).toHaveAttribute('href', '/results?page=1');
    expect(previous).toHaveClass('nt-pagination-link', 'nt-pagination-step');
    expect(previous.firstElementChild?.tagName).toBe('svg');
    const next = screen.getByRole('link', { name: 'Suivant' });
    expect(next).toHaveAttribute('aria-disabled', 'true');
    expect(next).toHaveAttribute('tabindex', '-1');
    expect(next.lastElementChild?.tagName).toBe('svg');
  });

  it('forwards refs to the DOM nodes', () => {
    const nav = createRef<HTMLElement>();
    const list = createRef<HTMLUListElement>();
    const item = createRef<HTMLLIElement>();
    const link = createRef<HTMLAnchorElement>();
    const previous = createRef<HTMLAnchorElement>();
    const next = createRef<HTMLAnchorElement>();
    const ellipsis = createRef<HTMLSpanElement>();
    render(
      <Pagination ref={nav}>
        <PaginationList ref={list}>
          <PaginationItem ref={item}>
            <PaginationPrevious ref={previous} href="?page=1" />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink ref={link} href="?page=2">
              2
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationEllipsis ref={ellipsis} />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext ref={next} href="?page=3" />
          </PaginationItem>
        </PaginationList>
      </Pagination>,
    );
    expect(nav.current?.tagName).toBe('NAV');
    expect(list.current).toBeInstanceOf(HTMLUListElement);
    expect(item.current).toBeInstanceOf(HTMLLIElement);
    expect(link.current).toBeInstanceOf(HTMLAnchorElement);
    expect(previous.current).toBeInstanceOf(HTMLAnchorElement);
    expect(next.current).toBeInstanceOf(HTMLAnchorElement);
    expect(ellipsis.current).toBeInstanceOf(HTMLSpanElement);
  });

  it('renders on the server', () => {
    const html = renderToString(<Pages page={1} pageCount={10} />);
    expect(html).toContain('<nav aria-label="Pagination" class="nt-pagination" data-size="md">');
    expect(html).toContain('aria-current="page"');
    expect(html).toContain('aria-disabled="true"');
    expect(html).toContain('More pages');
  });
});

describe('getPaginationRange', () => {
  it('lists every page when they all fit', () => {
    expect(getPaginationRange({ page: 1, pageCount: 1 })).toEqual([1]);
    expect(getPaginationRange({ page: 3, pageCount: 7 })).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('returns nothing without pages', () => {
    expect(getPaginationRange({ page: 1, pageCount: 0 })).toEqual([]);
    expect(getPaginationRange({ page: 1, pageCount: -3 })).toEqual([]);
  });

  it('puts the ellipses around the sibling window', () => {
    expect(getPaginationRange({ page: 1, pageCount: 10 })).toEqual([1, 2, 3, 4, 5, 'ellipsis-end', 10]);
    expect(getPaginationRange({ page: 4, pageCount: 10 })).toEqual([1, 2, 3, 4, 5, 'ellipsis-end', 10]);
    expect(getPaginationRange({ page: 5, pageCount: 10 })).toEqual([1, 'ellipsis-start', 4, 5, 6, 'ellipsis-end', 10]);
    expect(getPaginationRange({ page: 7, pageCount: 10 })).toEqual([1, 'ellipsis-start', 6, 7, 8, 9, 10]);
    expect(getPaginationRange({ page: 10, pageCount: 10 })).toEqual([1, 'ellipsis-start', 6, 7, 8, 9, 10]);
  });

  it('keeps the same length on every page so the control does not jump', () => {
    for (let page = 1; page <= 20; page++) {
      expect(getPaginationRange({ page, pageCount: 20 })).toHaveLength(7);
      expect(getPaginationRange({ page, pageCount: 20, siblingCount: 2, boundaryCount: 2 })).toHaveLength(11);
    }
  });

  it('never hides a single page behind an ellipsis', () => {
    for (let page = 1; page <= 30; page++) {
      const items = getPaginationRange({ page, pageCount: 30, siblingCount: 1, boundaryCount: 2 });
      const numbers = items.filter((item): item is number => typeof item === 'number');
      for (let index = 0; index < items.length; index++) {
        if (typeof items[index] === 'number') continue;
        const before = items[index - 1] as number;
        const after = items[index + 1] as number;
        expect(after - before).toBeGreaterThan(2);
      }
      expect(numbers).toContain(page);
      expect(numbers[0]).toBe(1);
      expect(numbers.at(-1)).toBe(30);
    }
  });

  it('follows siblingCount and boundaryCount', () => {
    expect(getPaginationRange({ page: 10, pageCount: 20, siblingCount: 2, boundaryCount: 2 })).toEqual([
      1,
      2,
      'ellipsis-start',
      8,
      9,
      10,
      11,
      12,
      'ellipsis-end',
      19,
      20,
    ]);
    expect(getPaginationRange({ page: 10, pageCount: 20, siblingCount: 0, boundaryCount: 0 })).toEqual([
      'ellipsis-start',
      10,
      'ellipsis-end',
    ]);
  });

  it('clamps the page into range', () => {
    expect(getPaginationRange({ page: 0, pageCount: 10 })).toEqual([1, 2, 3, 4, 5, 'ellipsis-end', 10]);
    expect(getPaginationRange({ page: 99, pageCount: 10 })).toEqual([1, 'ellipsis-start', 6, 7, 8, 9, 10]);
  });
});
