import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { Field, FieldDescription, FieldError, FieldLabel } from '../field/field.tsx';
import { Label } from '../field/label.tsx';
import { Checkbox, type CheckedState } from './checkbox.tsx';

describe('Checkbox', () => {
  it('renders the styled checkbox with its indicator', () => {
    render(<Checkbox aria-label="Accept" className="custom" />);
    const checkbox = screen.getByRole('checkbox', { name: 'Accept' });
    expect(checkbox).toHaveClass('nt-checkbox', 'custom');
    expect(checkbox.querySelector('.nt-checkbox-indicator svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('toggles with the keyboard per the APG: Space yes, Enter no', async () => {
    const user = userEvent.setup();
    render(<Checkbox aria-label="Accept" />);
    await user.tab();
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(checkbox).toHaveAttribute('data-state', 'unchecked');
    await user.keyboard(' ');
    expect(checkbox).toHaveAttribute('data-state', 'checked');
  });

  it('works controlled with the indeterminate state', async () => {
    const user = userEvent.setup();
    function SelectAll() {
      const [checked, setChecked] = useState<CheckedState>('indeterminate');
      return <Checkbox aria-label="Select all" checked={checked} onCheckedChange={setChecked} />;
    }
    render(<SelectAll />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toHaveAttribute('aria-checked', 'mixed');
    expect(checkbox.querySelector('.nt-checkbox-indicator')).toHaveAttribute('data-state', 'indeterminate');
    await user.click(checkbox);
    expect(checkbox).toHaveAttribute('aria-checked', 'true');
  });

  it('is labelled by a Field and toggles when its label is clicked', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <Field invalid required>
        <Checkbox onCheckedChange={onCheckedChange} />
        <FieldLabel>Accept the terms</FieldLabel>
        <FieldDescription>You can withdraw at any time.</FieldDescription>
        <FieldError>You must accept the terms.</FieldError>
      </Field>,
    );
    const checkbox = screen.getByRole('checkbox', { name: 'Accept the terms' });
    expect(checkbox).toHaveAttribute('aria-invalid', 'true');
    expect(checkbox).toHaveAttribute('aria-required', 'true');
    expect(checkbox).toHaveAccessibleDescription('You can withdraw at any time. You must accept the terms.');
    await user.click(screen.getByText('Accept the terms'));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(checkbox).toBeChecked();
  });

  it('toggles when a wrapping label is clicked', async () => {
    const user = userEvent.setup();
    render(
      <Label>
        <Checkbox /> Remember me
      </Label>,
    );
    await user.click(screen.getByText('Remember me'));
    expect(screen.getByRole('checkbox', { name: 'Remember me' })).toBeChecked();
  });

  it('is disabled by its Field', async () => {
    const user = userEvent.setup();
    render(
      <Field disabled>
        <Checkbox />
        <FieldLabel>Locked</FieldLabel>
      </Field>,
    );
    const checkbox = screen.getByRole('checkbox', { name: 'Locked' });
    expect(checkbox).toBeDisabled();
    await user.click(screen.getByText('Locked'));
    expect(checkbox).not.toBeChecked();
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
          <Checkbox name="updates" value="yes" />
          <FieldLabel>Send me updates</FieldLabel>
        </Field>
        <button type="submit">Save</button>
        <button type="reset">Reset</button>
      </form>,
    );
    const checkbox = screen.getByRole('checkbox', { name: 'Send me updates' });
    await user.click(checkbox);
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(data?.getAll('updates')).toEqual(['yes']);
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(checkbox).not.toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(data?.has('updates')).toBe(false);
  });

  it('forwards the ref to the button', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Checkbox aria-label="Ref" ref={ref} />);
    expect(ref.current).toHaveAttribute('role', 'checkbox');
  });

  it('renders on the server inside a Field', () => {
    const html = renderToString(
      <Field>
        <Checkbox defaultChecked="indeterminate" />
        <FieldLabel>All</FieldLabel>
      </Field>,
    );
    const container = document.createElement('div');
    container.innerHTML = html;
    const button = container.querySelector('button');
    expect(button?.getAttribute('aria-checked')).toBe('mixed');
    expect(container.querySelector('label')?.getAttribute('for')).toBe(button?.id);
  });
});
