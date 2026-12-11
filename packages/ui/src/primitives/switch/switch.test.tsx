import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { Switch, SwitchThumb } from './switch.tsx';

describe('Switch primitive', () => {
  it('renders a button with the switch role and state', () => {
    render(
      <Switch aria-label="Wi-Fi">
        <SwitchThumb data-testid="thumb" />
      </Switch>,
    );
    const control = screen.getByRole('switch', { name: 'Wi-Fi' });
    expect(control.tagName).toBe('BUTTON');
    expect(control).toHaveAttribute('type', 'button');
    expect(control).toHaveAttribute('aria-checked', 'false');
    expect(control).toHaveAttribute('data-state', 'unchecked');
    expect(screen.getByTestId('thumb')).toHaveAttribute('data-state', 'unchecked');
  });

  it('toggles with click, Space and Enter', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="Wi-Fi" onCheckedChange={onCheckedChange} />);
    const control = screen.getByRole('switch');
    await user.click(control);
    expect(control).toBeChecked();
    await user.keyboard(' ');
    expect(control).not.toBeChecked();
    await user.keyboard('{Enter}');
    expect(control).toBeChecked();
    expect(onCheckedChange.mock.calls).toEqual([[true], [false], [true]]);
  });

  it('is controlled', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [checked, setChecked] = useState(true);
      return (
        <>
          <Switch aria-label="Controlled" checked={checked} onCheckedChange={setChecked} />
          <output>{String(checked)}</output>
        </>
      );
    }
    render(<Controlled />);
    await user.click(screen.getByRole('switch'));
    expect(screen.getByRole('status')).toHaveTextContent('false');
    expect(screen.getByRole('switch')).toHaveAttribute('data-state', 'unchecked');
  });

  it('is disabled natively', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="Off" disabled onCheckedChange={onCheckedChange} />);
    await user.click(screen.getByRole('switch'));
    expect(screen.getByRole('switch')).toBeDisabled();
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it('submits through FormData, honours required and resets silently', async () => {
    const user = userEvent.setup();
    let data: FormData | undefined;
    const onSubmit = vi.fn();
    const nativeChange = vi.fn();
    render(
      <form
        ref={(form) => {
          form?.addEventListener('change', nativeChange);
        }}
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
          data = new FormData(event.currentTarget);
        }}
      >
        <Switch aria-label="Accept" name="accept" required />
        <Switch aria-label="Dark" name="dark" value="yes" defaultChecked />
        <button type="submit">Send</button>
        <button type="reset">Reset</button>
      </form>,
    );
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSubmit).not.toHaveBeenCalled();

    await user.click(screen.getByRole('switch', { name: 'Accept' }));
    expect(nativeChange).toHaveBeenCalledOnce();
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(data?.get('accept')).toBe('on');
    expect(data?.get('dark')).toBe('yes');

    await user.click(screen.getByRole('switch', { name: 'Dark' }));
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByRole('switch', { name: 'Accept' })).not.toBeChecked();
    expect(screen.getByRole('switch', { name: 'Dark' })).toBeChecked();
    expect(nativeChange).toHaveBeenCalledTimes(2);
  });

  it('forwards the ref to the button', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Switch aria-label="Ref" ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it('renders on the server', () => {
    const html = renderToString(
      <Switch aria-label="SSR" defaultChecked>
        <SwitchThumb />
      </Switch>,
    );
    expect(html).toContain('role="switch"');
    expect(html).toContain('aria-checked="true"');
    expect(html).toContain('data-state="checked"');
  });
});
