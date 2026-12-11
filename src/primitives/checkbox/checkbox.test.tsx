import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { Checkbox, CheckboxIndicator, type CheckedState } from './checkbox.tsx';

function hiddenInput(container: HTMLElement): HTMLInputElement {
  const input = container.querySelector('input[type="checkbox"]');
  if (!(input instanceof HTMLInputElement)) throw new Error('no bubble input');
  return input;
}

describe('Checkbox primitive', () => {
  it('renders a button with the checkbox role and state', () => {
    render(<Checkbox aria-label="Accept" />);
    const checkbox = screen.getByRole('checkbox', { name: 'Accept' });
    expect(checkbox.tagName).toBe('BUTTON');
    expect(checkbox).toHaveAttribute('type', 'button');
    expect(checkbox).toHaveAttribute('aria-checked', 'false');
    expect(checkbox).toHaveAttribute('data-state', 'unchecked');
  });

  it('toggles with click and Space, not with Enter', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Checkbox aria-label="Accept" onCheckedChange={onCheckedChange} />);
    const checkbox = screen.getByRole('checkbox');
    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    await user.keyboard(' ');
    expect(checkbox).not.toBeChecked();
    await user.keyboard('{Enter}');
    expect(checkbox).not.toBeChecked();
    expect(onCheckedChange.mock.calls).toEqual([[true], [false]]);
  });

  it('supports the indeterminate state, which becomes checked on toggle', async () => {
    const user = userEvent.setup();
    render(
      <Checkbox aria-label="All" defaultChecked="indeterminate">
        <CheckboxIndicator data-testid="indicator" />
      </Checkbox>,
    );
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toHaveAttribute('aria-checked', 'mixed');
    expect(checkbox).toHaveAttribute('data-state', 'indeterminate');
    expect(screen.getByTestId('indicator')).toHaveAttribute('data-state', 'indeterminate');
    await user.click(checkbox);
    expect(checkbox).toHaveAttribute('aria-checked', 'true');
  });

  it('is controlled', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [checked, setChecked] = useState<CheckedState>('indeterminate');
      return (
        <>
          <Checkbox aria-label="Controlled" checked={checked} onCheckedChange={setChecked} />
          <output>{String(checked)}</output>
        </>
      );
    }
    render(<Controlled />);
    await user.click(screen.getByRole('checkbox'));
    expect(screen.getByRole('status')).toHaveTextContent('true');
    await user.click(screen.getByRole('checkbox'));
    expect(screen.getByRole('status')).toHaveTextContent('false');
  });

  it('does not change when a controlled value is not updated', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Checkbox aria-label="Fixed" checked={false} onCheckedChange={onCheckedChange} />);
    await user.click(screen.getByRole('checkbox'));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it('renders the indicator only while checked unless force-mounted', async () => {
    const user = userEvent.setup();
    render(
      <Checkbox aria-label="Accept">
        <CheckboxIndicator data-testid="indicator" />
      </Checkbox>,
    );
    expect(screen.queryByTestId('indicator')).not.toBeInTheDocument();
    await user.click(screen.getByRole('checkbox'));
    expect(screen.getByTestId('indicator')).toHaveAttribute('data-state', 'checked');
  });

  it('is disabled natively', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Checkbox aria-label="Off" disabled onCheckedChange={onCheckedChange} />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toBeDisabled();
    expect(checkbox).toHaveAttribute('data-disabled');
    await user.click(checkbox);
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it('omits the hidden input outside a form', () => {
    const { container } = render(<Checkbox aria-label="Alone" />);
    expect(container.querySelector('input')).toBeNull();
  });

  it('submits name and value through FormData, honours required and resets', async () => {
    const user = userEvent.setup();
    let data: FormData | undefined;
    const onSubmit = vi.fn();
    const { container } = render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
          data = new FormData(event.currentTarget);
        }}
      >
        <Checkbox aria-label="Terms" name="terms" required />
        <Checkbox aria-label="News" name="news" value="weekly" defaultChecked />
        <button type="submit">Send</button>
        <button type="reset">Reset</button>
      </form>,
    );
    const input = hiddenInput(container);
    expect(input).toHaveAttribute('aria-hidden', 'true');
    expect(input).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('checkbox', { name: 'Terms' })).toHaveAttribute('aria-required', 'true');

    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSubmit).not.toHaveBeenCalled();

    await user.click(screen.getByRole('checkbox', { name: 'Terms' }));
    await user.click(screen.getByRole('checkbox', { name: 'News' }));
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(data?.get('terms')).toBe('on');
    expect(data?.has('news')).toBe(false);

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByRole('checkbox', { name: 'Terms' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'News' })).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('dispatches one click and the input/change events from the hidden input, and none on reset', async () => {
    const user = userEvent.setup();
    const onFormChange = vi.fn();
    const onFormClick = vi.fn();
    const nativeChange = vi.fn();
    render(
      <form
        ref={(form) => {
          form?.addEventListener('change', nativeChange);
        }}
        onChange={onFormChange}
        onClick={onFormClick}
      >
        <Checkbox aria-label="Terms" name="terms" />
        <button type="reset">Reset</button>
      </form>,
    );
    await user.click(screen.getByRole('checkbox'));
    expect(onFormChange).toHaveBeenCalledOnce();
    expect(nativeChange).toHaveBeenCalledOnce();
    expect(onFormClick).toHaveBeenCalledOnce();
    const changeEvent: unknown = onFormChange.mock.calls[0]?.[0];
    expect((changeEvent as { target: unknown }).target).toBeInstanceOf(HTMLInputElement);

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByRole('checkbox')).not.toBeChecked();
    expect(nativeChange).toHaveBeenCalledOnce();
  });

  it('moves focus from the hidden input to the checkbox', () => {
    const { container } = render(
      <form>
        <Checkbox aria-label="Terms" required />
      </form>,
    );
    hiddenInput(container).focus();
    expect(screen.getByRole('checkbox')).toHaveFocus();
  });

  it('forwards the ref to the button', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Checkbox aria-label="Ref" ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it('renders on the server with its hidden input', () => {
    const html = renderToString(<Checkbox aria-label="SSR" name="ssr" defaultChecked />);
    expect(html).toContain('role="checkbox"');
    expect(html).toContain('aria-checked="true"');
    expect(html).toContain('type="checkbox"');
  });
});
