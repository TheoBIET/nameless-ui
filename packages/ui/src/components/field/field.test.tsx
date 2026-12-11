import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  useFieldControl,
  type FieldControlOptions,
} from './field.tsx';
import { Label } from './label.tsx';

function Control(props: FieldControlOptions) {
  const control = useFieldControl(props);
  return (
    <input
      id={control.id}
      disabled={control.disabled}
      required={control.required}
      aria-invalid={control.invalid || undefined}
      aria-describedby={control['aria-describedby']}
    />
  );
}

describe('Field', () => {
  it('labels the control and links the description', () => {
    render(
      <Field>
        <FieldLabel>Email</FieldLabel>
        <Control />
        <FieldDescription>We never share it.</FieldDescription>
      </Field>,
    );
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toHaveAccessibleDescription('We never share it.');
    expect(input).not.toBeInvalid();
  });

  it('passes invalid, required and disabled to the control and the label', () => {
    render(
      <Field invalid required disabled data-testid="field">
        <FieldLabel>Email</FieldLabel>
        <Control />
      </Field>,
    );
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toBeInvalid();
    expect(input).toBeRequired();
    expect(input).toBeDisabled();
    expect(screen.getByText('Email')).toHaveAttribute('data-required');
    expect(screen.getByText('Email')).toHaveAttribute('data-disabled');
    expect(screen.getByTestId('field')).toHaveAttribute('data-invalid');
  });

  it('renders the error only while invalid and describes the control with it', () => {
    const { rerender } = render(
      <Field>
        <FieldLabel>Email</FieldLabel>
        <Control />
        <FieldDescription>Work address.</FieldDescription>
        <FieldError>Enter a valid email.</FieldError>
      </Field>,
    );
    expect(screen.queryByText('Enter a valid email.')).not.toBeInTheDocument();
    rerender(
      <Field invalid>
        <FieldLabel>Email</FieldLabel>
        <Control />
        <FieldDescription>Work address.</FieldDescription>
        <FieldError>Enter a valid email.</FieldError>
      </Field>,
    );
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input.getAttribute('aria-describedby')?.split(' ')).toHaveLength(2);
  });

  it('announces an error that appears after mount through a polite live region, once filled', async () => {
    function Form() {
      const [invalid, setInvalid] = useState(false);
      return (
        <>
          <Field invalid={invalid}>
            <FieldLabel>Email</FieldLabel>
            <Control />
            <FieldError>Enter a valid email.</FieldError>
          </Field>
          <button type="button" onClick={() => setInvalid(true)}>
            Validate
          </button>
        </>
      );
    }
    render(<Form />);
    // Synchronous click: no animation frame can run before the empty-region assertion below.
    fireEvent.click(screen.getByRole('button', { name: 'Validate' }));
    const input = screen.getByRole('textbox', { name: 'Email' });
    const region = document.getElementById(input.getAttribute('aria-describedby') ?? '');
    expect(region).toHaveAttribute('aria-live', 'polite');
    expect(region).not.toHaveAttribute('role');
    // The region exists empty first, then receives the message.
    expect(region).toBeEmptyDOMElement();
    expect(await screen.findByText('Enter a valid email.')).toBe(region);
    expect(input).toHaveAccessibleDescription('Enter a valid email.');
  });

  it('keeps the label pointing at a control rendered with its own id', () => {
    render(
      <Field>
        <FieldLabel>Name</FieldLabel>
        <Control id="custom-id" />
      </Field>,
    );
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('id', 'custom-id');
  });

  it('merges the control aria-describedby with the field ids', () => {
    render(
      <Field>
        <FieldLabel>Name</FieldLabel>
        <Control aria-describedby="extra" />
        <FieldDescription>Help</FieldDescription>
      </Field>,
    );
    const describedBy = screen.getByRole('textbox').getAttribute('aria-describedby') ?? '';
    expect(describedBy.startsWith('extra ')).toBe(true);
  });

  it('throws a helpful error when a part is used outside a Field', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<FieldLabel>Lost</FieldLabel>)).toThrow('`FieldLabel` must be used within `Field`');
    spy.mockRestore();
  });

  it('renders on the server with the label and server-side error in place', () => {
    const html = renderToString(
      <Field invalid>
        <FieldLabel>Email</FieldLabel>
        <Control />
        <FieldError>Required.</FieldError>
      </Field>,
    );
    const container = document.createElement('div');
    container.innerHTML = html;
    const label = container.querySelector('label');
    const input = container.querySelector('input');
    expect(label?.getAttribute('for')).toBe(input?.id);
    expect(container.querySelector('.nt-field-error')?.textContent).toBe('Required.');
  });
});

describe('Label', () => {
  it('is a native label associated with htmlFor', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Label htmlFor="x" required>
          Name
        </Label>
        <input id="x" />
      </>,
    );
    const label = screen.getByText('Name');
    expect(label.tagName).toBe('LABEL');
    expect(label).toHaveClass('nt-label');
    await user.click(label);
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus();
  });
});
