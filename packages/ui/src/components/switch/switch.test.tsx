import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { Field, FieldDescription, FieldError, FieldLabel } from '../field/field.tsx';
import { Label } from '../field/label.tsx';
import { Switch } from './switch.tsx';

describe('Switch', () => {
  it('renders the styled switch with its thumb and size', () => {
    render(<Switch aria-label="Wi-Fi" size="sm" className="custom" />);
    const control = screen.getByRole('switch', { name: 'Wi-Fi' });
    expect(control).toHaveClass('nt-switch', 'custom');
    expect(control).toHaveAttribute('data-size', 'sm');
    expect(control.querySelector('.nt-switch-thumb')).toHaveAttribute('data-state', 'unchecked');
  });

  it('defaults to the medium size', () => {
    render(<Switch aria-label="Wi-Fi" />);
    expect(screen.getByRole('switch')).toHaveAttribute('data-size', 'md');
  });

  it('is reachable with Tab and toggles with Space and Enter', async () => {
    const user = userEvent.setup();
    render(<Switch aria-label="Bluetooth" />);
    await user.tab();
    const control = screen.getByRole('switch');
    expect(control).toHaveFocus();
    await user.keyboard(' ');
    expect(control).toHaveAttribute('data-state', 'checked');
    await user.keyboard('{Enter}');
    expect(control).toHaveAttribute('data-state', 'unchecked');
  });

  it('is labelled by a Field and toggles when its label is clicked', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <Field invalid required>
        <FieldLabel>Share usage data</FieldLabel>
        <Switch onCheckedChange={onCheckedChange} />
        <FieldDescription>Anonymous and aggregated.</FieldDescription>
        <FieldError>Required for the beta.</FieldError>
      </Field>,
    );
    const control = screen.getByRole('switch', { name: 'Share usage data' });
    expect(control).toHaveAttribute('aria-invalid', 'true');
    expect(control).toHaveAttribute('aria-required', 'true');
    expect(control).toHaveAccessibleDescription('Anonymous and aggregated. Required for the beta.');
    await user.click(screen.getByText('Share usage data'));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it('toggles when a wrapping label is clicked', async () => {
    const user = userEvent.setup();
    render(
      <Label>
        Airplane mode <Switch />
      </Label>,
    );
    await user.click(screen.getByText('Airplane mode'));
    expect(screen.getByRole('switch', { name: 'Airplane mode' })).toBeChecked();
  });

  it('is disabled by its Field', () => {
    render(
      <Field disabled>
        <Switch defaultChecked />
        <FieldLabel>Locked</FieldLabel>
      </Field>,
    );
    expect(screen.getByRole('switch', { name: 'Locked' })).toBeDisabled();
  });

  it('submits with the form and resets to its default', async () => {
    const user = userEvent.setup();
    let data: FormData | undefined;
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          data = new FormData(event.currentTarget);
        }}
      >
        <Field>
          <Switch name="notifications" defaultChecked />
          <FieldLabel>Notifications</FieldLabel>
        </Field>
        <button type="submit">Save</button>
        <button type="reset">Reset</button>
      </form>,
    );
    const control = screen.getByRole('switch', { name: 'Notifications' });
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(data?.get('notifications')).toBe('on');
    await user.click(control);
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(data?.has('notifications')).toBe(false);
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(control).toBeChecked();
  });

  it('forwards the ref to the button', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Switch aria-label="Ref" ref={ref} />);
    expect(ref.current).toHaveAttribute('role', 'switch');
  });

  it('renders on the server inside a Field', () => {
    const html = renderToString(
      <Field>
        <Switch defaultChecked />
        <FieldLabel>Wi-Fi</FieldLabel>
      </Field>,
    );
    const container = document.createElement('div');
    container.innerHTML = html;
    const button = container.querySelector('button');
    expect(button?.getAttribute('aria-checked')).toBe('true');
    expect(container.querySelector('label')?.getAttribute('for')).toBe(button?.id);
  });
});
