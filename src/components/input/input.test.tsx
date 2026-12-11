import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { Field, FieldDescription, FieldError, FieldLabel } from '../field/field.tsx';
import { Input } from './input.tsx';

describe('Input', () => {
  it('renders a native input inside a styled wrapper', () => {
    render(<Input aria-label="Name" className="custom" placeholder="Ada" />);
    const input = screen.getByRole('textbox', { name: 'Name' });
    expect(input).toHaveClass('nt-input-field');
    expect(input).toHaveAttribute('placeholder', 'Ada');
    const wrapper = input.parentElement;
    expect(wrapper).toHaveClass('nt-input', 'custom');
    expect(wrapper).toHaveAttribute('data-size', 'md');
  });

  it('exposes size and states as data attributes', () => {
    render(<Input aria-label="Name" size="lg" invalid disabled readOnly htmlSize={12} />);
    const input = screen.getByRole('textbox');
    const wrapper = input.parentElement;
    expect(wrapper).toHaveAttribute('data-size', 'lg');
    expect(wrapper).toHaveAttribute('data-invalid');
    expect(wrapper).toHaveAttribute('data-disabled');
    expect(wrapper).toHaveAttribute('data-readonly');
    expect(input).toBeInvalid();
    expect(input).toBeDisabled();
    expect(input).toHaveAttribute('size', '12');
  });

  it('passes the type through', () => {
    render(<Input aria-label="Email" type="email" />);
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute('type', 'email');
  });

  it('works uncontrolled and controlled', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    function Controlled() {
      const [value, setValue] = useState('');
      return (
        <Input aria-label="Controlled" value={value} onChange={(event) => setValue(event.target.value.toUpperCase())} />
      );
    }
    render(
      <>
        <Input aria-label="Uncontrolled" defaultValue="a" onChange={onChange} />
        <Controlled />
      </>,
    );
    await user.type(screen.getByRole('textbox', { name: 'Uncontrolled' }), 'bc');
    expect(screen.getByRole('textbox', { name: 'Uncontrolled' })).toHaveValue('abc');
    expect(onChange).toHaveBeenCalledTimes(2);
    await user.type(screen.getByRole('textbox', { name: 'Controlled' }), 'hi');
    expect(screen.getByRole('textbox', { name: 'Controlled' })).toHaveValue('HI');
  });

  it('renders slots and focuses the input when a decorative slot is pressed', async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(
      <Input
        aria-label="Search"
        startSlot={<svg data-testid="icon" aria-hidden="true" />}
        endSlot={
          <button type="button" onClick={onClear}>
            Clear
          </button>
        }
      />,
    );
    await user.click(screen.getByTestId('icon'));
    expect(screen.getByRole('textbox', { name: 'Search' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onClear).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Clear' })).toHaveFocus();
  });

  it('is reachable with Tab and skipped when disabled', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Input aria-label="First" />
        <Input aria-label="Second" disabled />
        <Input aria-label="Third" />
      </>,
    );
    await user.tab();
    expect(screen.getByRole('textbox', { name: 'First' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('textbox', { name: 'Third' })).toHaveFocus();
  });

  it('gets its label, description, error and states from a Field', async () => {
    const user = userEvent.setup();
    render(
      <Field invalid required>
        <FieldLabel>Email</FieldLabel>
        <Input type="email" />
        <FieldDescription>Work address.</FieldDescription>
        <FieldError>Enter a valid email.</FieldError>
      </Field>,
    );
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toBeInvalid();
    expect(input).toBeRequired();
    expect(input).toHaveAccessibleDescription('Work address. Enter a valid email.');
    expect(input.parentElement).toHaveAttribute('data-invalid');
    await user.click(screen.getByText('Email'));
    expect(input).toHaveFocus();
  });

  it('submits its value with the form and resets', async () => {
    const user = userEvent.setup();
    let data: FormData | undefined;
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          data = new FormData(event.currentTarget);
        }}
      >
        <Input aria-label="City" name="city" defaultValue="Paris" />
        <button type="submit">Send</button>
        <button type="reset">Reset</button>
      </form>,
    );
    const input = screen.getByRole('textbox', { name: 'City' });
    await user.clear(input);
    await user.type(input, 'Lyon');
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(data?.get('city')).toBe('Lyon');
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(input).toHaveValue('Paris');
  });

  it('blocks submission while required and empty', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    render(
      <form onSubmit={(event) => onSubmit(event.nativeEvent)}>
        <Field required>
          <FieldLabel>Name</FieldLabel>
          <Input name="name" />
        </Field>
        <button type="submit">Send</button>
      </form>,
    );
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox', { name: 'Name' })).toBeInvalid();
  });

  it('forwards the ref to the input', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input aria-label="Ref" ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });

  it('renders on the server inside a Field', () => {
    const html = renderToString(
      <Field>
        <FieldLabel>Email</FieldLabel>
        <Input type="email" startSlot="@" />
      </Field>,
    );
    expect(html).toContain('nt-input');
    expect(html).toContain('type="email"');
    const container = document.createElement('div');
    container.innerHTML = html;
    expect(container.querySelector('label')?.getAttribute('for')).toBe(container.querySelector('input')?.id);
  });
});
