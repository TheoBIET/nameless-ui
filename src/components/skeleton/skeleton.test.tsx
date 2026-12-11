import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Skeleton } from './skeleton.tsx';

describe('Skeleton', () => {
  it('renders a hidden rect placeholder by default', () => {
    const { container } = render(<Skeleton className="custom" style={{ width: 120 }} />);
    const skeleton = container.firstElementChild as HTMLElement;
    expect(skeleton.tagName).toBe('SPAN');
    expect(skeleton).toHaveClass('nt-skeleton', 'custom');
    expect(skeleton).toHaveAttribute('aria-hidden', 'true');
    expect(skeleton).toHaveAttribute('data-shape', 'rect');
    expect(skeleton).not.toHaveAttribute('data-content');
    expect(skeleton).not.toHaveAttribute('inert');
    expect(skeleton.style.width).toBe('120px');
  });

  it('exposes the shape', () => {
    const { container } = render(
      <>
        <Skeleton shape="text" />
        <Skeleton shape="circle" />
      </>,
    );
    const [text, circle] = container.querySelectorAll('.nt-skeleton');
    expect(text).toHaveAttribute('data-shape', 'text');
    expect(circle).toHaveAttribute('data-shape', 'circle');
  });

  // jsdom does not implement `inert`: the keyboard path is tested in the browser (Skeleton.stories.tsx, Accessibility).
  it('becomes its single element child and makes it inert', () => {
    render(
      <>
        <Skeleton className="skel">
          <button type="button" className="own">
            Save
          </button>
        </Skeleton>
        <button type="button">After</button>
      </>,
    );
    const save = screen.getByText('Save');
    expect(save.tagName).toBe('BUTTON');
    expect(save).toHaveClass('nt-skeleton', 'skel', 'own');
    expect(save).toHaveAttribute('aria-hidden', 'true');
    expect(save).toHaveAttribute('inert');
    expect(save).toHaveAttribute('data-content');
    expect(save).not.toHaveAttribute('data-shape');
    expect(screen.queryByRole('button', { name: 'Save' })).toBeNull();
    expect(screen.getByRole('button', { name: 'After' })).toBeInTheDocument();
  });

  it('wraps text children in an inert span', () => {
    const { container } = render(<Skeleton>Ada Lovelace</Skeleton>);
    const skeleton = container.firstElementChild as HTMLElement;
    expect(skeleton.tagName).toBe('SPAN');
    expect(skeleton).toHaveTextContent('Ada Lovelace');
    expect(skeleton).toHaveAttribute('inert');
    expect(skeleton).toHaveAttribute('data-content');
  });

  it('wraps a fragment instead of slotting onto it', () => {
    const { container } = render(
      <Skeleton>
        <>
          <b>Ada</b> Lovelace
        </>
      </Skeleton>,
    );
    const skeleton = container.firstElementChild as HTMLElement;
    expect(skeleton.tagName).toBe('SPAN');
    expect(skeleton).toHaveClass('nt-skeleton');
  });

  it('shows the children untouched once loaded', () => {
    const { rerender, container } = render(
      <Skeleton loading>
        <button type="button">Save</button>
      </Skeleton>,
    );
    expect(screen.queryByRole('button')).toBeNull();
    rerender(
      <Skeleton loading={false}>
        <button type="button">Save</button>
      </Skeleton>,
    );
    const save = screen.getByRole('button', { name: 'Save' });
    expect(save).not.toHaveClass('nt-skeleton');
    expect(save).not.toHaveAttribute('inert');
    rerender(<Skeleton loading={false} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('forwards ref to the placeholder and composes with the child ref', () => {
    const ref = createRef<HTMLSpanElement>();
    const childRef = createRef<HTMLButtonElement>();
    const { rerender, container } = render(<Skeleton ref={ref} />);
    expect(ref.current).toBe(container.firstElementChild);
    rerender(
      <Skeleton ref={ref}>
        <button ref={childRef} type="button">
          Save
        </button>
      </Skeleton>,
    );
    expect(childRef.current?.tagName).toBe('BUTTON');
    expect(ref.current).toBe(childRef.current);
  });

  it('renders on the server', () => {
    const html = renderToString(
      <p>
        <Skeleton shape="text" /> <Skeleton>Ada</Skeleton>
      </p>,
    );
    expect(html).toContain('nt-skeleton');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('inert=""');
  });
});
