import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ANNOUNCER_ATTRIBUTE, announce, clearAnnouncer } from '../../utils/announce.ts';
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

describe('FieldError announcements', () => {
  const polite = () => document.querySelector(`[${ANNOUNCER_ATTRIBUTE}] [aria-live="polite"]`)?.textContent ?? '';
  // Long enough for the announcer's first-message delay and its clear-to-set gap.
  const settle = () => act(() => vi.advanceTimersByTimeAsync(200));

  // A fresh announcer per test: earlier tests announced with real timers, and their dedupe memory would drop ours.
  beforeEach(() => {
    for (const container of document.querySelectorAll(`[${ANNOUNCER_ATTRIBUTE}]`)) container.remove();
  });

  afterEach(() => {
    clearAnnouncer();
    vi.useRealTimers();
  });

  function Form({ initial = false, message = 'Enter a valid email.' }: { initial?: boolean; message?: string }) {
    const [invalid, setInvalid] = useState(initial);
    return (
      <>
        <Field invalid={invalid}>
          <FieldLabel>Email</FieldLabel>
          <Control />
          <FieldError>
            {message && (
              <>
                <strong>Error:</strong> {message}
              </>
            )}
          </FieldError>
        </Field>
        <button type="button" onClick={() => setInvalid(true)}>
          Validate
        </button>
        <button type="button" onClick={() => setInvalid(false)}>
          Fix
        </button>
      </>
    );
  }

  it('announces an error that appears after mount politely, through the shared announcer', async () => {
    vi.useFakeTimers();
    render(<Form />);
    fireEvent.click(screen.getByRole('button', { name: 'Validate' }));
    const input = screen.getByRole('textbox', { name: 'Email' });
    const error = document.getElementById(input.getAttribute('aria-describedby') ?? '');
    // Shown at once, with no live region of its own, and never an alert.
    expect(error).toHaveTextContent('Error: Enter a valid email.');
    expect(error).not.toHaveAttribute('aria-live');
    expect(error).not.toHaveAttribute('role');
    expect(input).toHaveAccessibleDescription('Error: Enter a valid email.');
    await settle();
    expect(polite()).toBe('Error: Enter a valid email.');
  });

  it('announces the new text when the error changes', async () => {
    vi.useFakeTimers();
    const { rerender } = render(<Form />);
    fireEvent.click(screen.getByRole('button', { name: 'Validate' }));
    await act(() => vi.advanceTimersByTimeAsync(2000));
    rerender(<Form message="Use your work address." />);
    await act(() => vi.advanceTimersByTimeAsync(2000));
    expect(polite()).toBe('Error: Use your work address.');
  });

  it('drops an error still waiting in the queue once the field is valid again', async () => {
    vi.useFakeTimers();
    const { rerender } = render(<Form />);
    // Another message holds the polite region for the interval, so the error waits in the queue.
    announce('Draft saved.');
    fireEvent.click(screen.getByRole('button', { name: 'Validate' }));
    await settle();
    expect(polite()).toBe('Draft saved.');
    fireEvent.click(screen.getByRole('button', { name: 'Fix' }));
    expect(screen.getByRole('textbox', { name: 'Email' })).not.toHaveAccessibleDescription();
    await act(() => vi.advanceTimersByTimeAsync(3000));
    expect(polite()).toBe('Draft saved.');

    // The same when the error's text clears while the field is still invalid.
    fireEvent.click(screen.getByRole('button', { name: 'Validate' }));
    await settle();
    announce('Draft saved again.');
    rerender(<Form message="Use your work address." />);
    await settle();
    rerender(<Form message="" />);
    await act(() => vi.advanceTimersByTimeAsync(5000));
    expect(polite()).toBe('Draft saved again.');
  });

  it('still announces in Strict Mode, whose second mount follows a cleanup', async () => {
    vi.useFakeTimers();
    render(
      <StrictMode>
        <Form />
      </StrictMode>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Validate' }));
    await settle();
    expect(polite()).toBe('Error: Enter a valid email.');
  });

  it('does not announce an error present on the first render: it is read with the control', async () => {
    vi.useFakeTimers();
    render(<Form initial />);
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAccessibleDescription('Error: Enter a valid email.');
    await settle();
    expect(document.querySelector(`[${ANNOUNCER_ATTRIBUTE}]`)).toBeNull();
  });
});
