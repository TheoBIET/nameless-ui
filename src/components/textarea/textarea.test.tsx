import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ANNOUNCER_ATTRIBUTE, clearAnnouncer } from '../../utils/announce.ts';
import { Field, FieldDescription, FieldError, FieldLabel } from '../field/field.tsx';
import { Textarea } from './textarea.tsx';

describe('Textarea', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders a native textarea inside a wrapper', () => {
    render(<Textarea aria-label="Message" className="custom" placeholder="Hello" />);
    const textarea = screen.getByRole('textbox', { name: 'Message' });
    expect(textarea.tagName).toBe('TEXTAREA');
    expect(textarea).toHaveClass('nt-textarea-field');
    expect(textarea).toHaveAttribute('placeholder', 'Hello');
    expect(textarea).toHaveAttribute('rows', '3');
    const wrapper = textarea.parentElement;
    expect(wrapper).toHaveClass('nt-textarea', 'custom');
    expect(wrapper).toHaveAttribute('data-size', 'md');
    expect(wrapper).not.toHaveAttribute('data-auto-resize');
  });

  it('exposes size and states as data attributes', () => {
    render(<Textarea aria-label="Message" size="lg" invalid disabled readOnly rows={5} />);
    const textarea = screen.getByRole('textbox');
    const wrapper = textarea.parentElement;
    expect(wrapper).toHaveAttribute('data-size', 'lg');
    expect(wrapper).toHaveAttribute('data-invalid');
    expect(wrapper).toHaveAttribute('data-disabled');
    expect(wrapper).toHaveAttribute('data-readonly');
    expect(textarea).toBeInvalid();
    expect(textarea).toBeDisabled();
    expect(textarea).toHaveAttribute('readonly');
    expect(textarea).toHaveAttribute('rows', '5');
  });

  it('works uncontrolled and controlled, and keeps line breaks', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    function Controlled() {
      const [value, setValue] = useState('');
      return (
        <Textarea
          aria-label="Controlled"
          value={value}
          onChange={(event) => setValue(event.target.value.toUpperCase())}
        />
      );
    }
    render(
      <>
        <Textarea aria-label="Uncontrolled" defaultValue="a" onChange={onChange} />
        <Controlled />
      </>,
    );
    await user.type(screen.getByRole('textbox', { name: 'Uncontrolled' }), 'b{Enter}c');
    expect(screen.getByRole('textbox', { name: 'Uncontrolled' })).toHaveValue('ab\nc');
    expect(onChange).toHaveBeenCalledTimes(3);
    await user.type(screen.getByRole('textbox', { name: 'Controlled' }), 'hi');
    expect(screen.getByRole('textbox', { name: 'Controlled' })).toHaveValue('HI');
  });

  it('is reachable with Tab and skipped when disabled', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Textarea aria-label="First" />
        <Textarea aria-label="Second" disabled />
        <Textarea aria-label="Third" />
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
        <FieldLabel>Reason</FieldLabel>
        <Textarea />
        <FieldDescription>Visible to the team.</FieldDescription>
        <FieldError>Tell us a little more.</FieldError>
      </Field>,
    );
    const textarea = screen.getByRole('textbox', { name: 'Reason' });
    expect(textarea).toBeInvalid();
    expect(textarea).toBeRequired();
    expect(textarea).toHaveAccessibleDescription('Visible to the team. Tell us a little more.');
    expect(textarea.parentElement).toHaveAttribute('data-invalid');
    await user.click(screen.getByText('Reason'));
    expect(textarea).toHaveFocus();
  });

  it('inherits disabled from a Field', () => {
    render(
      <Field disabled>
        <FieldLabel>Notes</FieldLabel>
        <Textarea />
      </Field>,
    );
    const textarea = screen.getByRole('textbox', { name: 'Notes' });
    expect(textarea).toBeDisabled();
    expect(textarea.parentElement).toHaveAttribute('data-disabled');
  });

  it('read-only keeps the value focusable but not editable', async () => {
    const user = userEvent.setup();
    render(<Textarea aria-label="Log" readOnly defaultValue="Line" />);
    const textarea = screen.getByRole('textbox', { name: 'Log' });
    await user.type(textarea, 'x');
    expect(textarea).toHaveFocus();
    expect(textarea).toHaveValue('Line');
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
        <Textarea aria-label="Note" name="note" defaultValue="Paris" />
        <button type="submit">Send</button>
        <button type="reset">Reset</button>
      </form>,
    );
    const textarea = screen.getByRole('textbox', { name: 'Note' });
    await user.clear(textarea);
    await user.type(textarea, 'Lyon');
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(data?.get('note')).toBe('Lyon');
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(textarea).toHaveValue('Paris');
  });

  it('blocks submission while required and empty', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    render(
      <form onSubmit={(event) => onSubmit(event.nativeEvent)}>
        <Field required>
          <FieldLabel>Message</FieldLabel>
          <Textarea name="message" />
        </Field>
        <button type="submit">Send</button>
      </form>,
    );
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox', { name: 'Message' })).toBeInvalid();
  });

  it('forwards the ref to the textarea', () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(<Textarea aria-label="Ref" ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLTextAreaElement);
  });

  describe('character count', () => {
    it('shows the count against maxLength and describes the textarea with it', async () => {
      const user = userEvent.setup();
      render(
        <Field>
          <FieldLabel>Bio</FieldLabel>
          <Textarea maxLength={10} showCount defaultValue="abc" />
          <FieldDescription>Public.</FieldDescription>
        </Field>,
      );
      const textarea = screen.getByRole('textbox', { name: 'Bio' });
      expect(textarea).toHaveAttribute('maxlength', '10');
      expect(screen.getByText('3/10')).toHaveAttribute('aria-hidden', 'true');
      expect(textarea).toHaveAccessibleDescription('Public. 7 characters left');
      await user.type(textarea, 'defghijklmnop');
      expect(textarea).toHaveValue('abcdefghij');
      expect(screen.getByText('10/10').parentElement).toHaveAttribute('data-state', 'reached');
      expect(textarea).toHaveAccessibleDescription('Public. 0 characters left');
    });

    it('counts without a limit', async () => {
      const user = userEvent.setup();
      render(<Textarea aria-label="Notes" showCount />);
      const textarea = screen.getByRole('textbox', { name: 'Notes' });
      expect(textarea).toHaveAccessibleDescription('0 characters');
      await user.type(textarea, 'a');
      expect(textarea).toHaveAccessibleDescription('1 character');
      expect(screen.getByText('1').parentElement).not.toHaveAttribute('data-state');
    });

    it('follows a controlled value, including one over the limit', () => {
      const { rerender } = render(
        <Textarea aria-label="Bio" maxLength={5} showCount value="abc" onChange={() => {}} />,
      );
      expect(screen.getByText('3/5').parentElement).toHaveAttribute('data-state', 'within');
      rerender(<Textarea aria-label="Bio" maxLength={5} showCount value="abcdefg" onChange={() => {}} />);
      expect(screen.getByText('7/5').parentElement).toHaveAttribute('data-state', 'exceeded');
      expect(screen.getByRole('textbox')).toHaveAccessibleDescription('2 characters too many');
    });

    it('announces what is left once typing pauses, not on every keystroke', async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      for (const container of document.querySelectorAll(`[${ANNOUNCER_ATTRIBUTE}]`)) container.remove();
      const polite = () => document.querySelector(`[${ANNOUNCER_ATTRIBUTE}] [aria-live="polite"]`)?.textContent ?? '';
      const { container } = render(<Textarea aria-label="Bio" maxLength={20} showCount />);
      // Through the shared announcer: the textarea has no live region of its own.
      expect(container.querySelector('[aria-live]')).toBeNull();
      await user.type(screen.getByRole('textbox'), 'abc');
      await act(() => vi.advanceTimersByTimeAsync(999));
      expect(polite()).toBe('');
      // The pause, the announcer's first-message delay and its clear-to-set gap.
      await act(() => vi.advanceTimersByTimeAsync(1 + 150));
      expect(polite()).toBe('17 characters left');
      clearAnnouncer();
    });

    it('translates the accessible count with formatCount', () => {
      render(
        <Textarea
          aria-label="Bio"
          maxLength={10}
          showCount
          defaultValue="ab"
          formatCount={(count, max) => `${(max ?? 0) - count} caractères restants`}
        />,
      );
      expect(screen.getByRole('textbox')).toHaveAccessibleDescription('8 caractères restants');
    });

    it('follows a form reset', async () => {
      const user = userEvent.setup();
      render(
        <form>
          <Textarea aria-label="Note" maxLength={10} showCount defaultValue="ab" />
          <button type="reset">Reset</button>
        </form>,
      );
      await user.type(screen.getByRole('textbox'), 'cde');
      expect(screen.getByText('5/10')).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Reset' }));
      expect(await screen.findByText('2/10')).toBeInTheDocument();
    });
  });

  describe('auto-resize', () => {
    it('marks the wrapper and passes the bounds to CSS', () => {
      render(<Textarea aria-label="Comment" autoResize rows={2} maxRows={6} />);
      const textarea = screen.getByRole('textbox');
      expect(textarea.parentElement).toHaveAttribute('data-auto-resize');
      expect(textarea.style.getPropertyValue('--nt-textarea-rows')).toBe('2');
      expect(textarea.style.getPropertyValue('--nt-textarea-max-rows')).toBe('6');
    });

    it('measures the content where field-sizing is not supported', async () => {
      // jsdom has no layout: the browser support and the content height are stubbed.
      const user = userEvent.setup();
      const supports = vi.spyOn(CSS, 'supports').mockReturnValue(false);
      const scrollHeight = vi.spyOn(HTMLTextAreaElement.prototype, 'scrollHeight', 'get').mockReturnValue(72);
      const { rerender } = render(<Textarea aria-label="Comment" autoResize />);
      const textarea = screen.getByRole('textbox');
      expect(textarea.style.height).toBe('72px');
      scrollHeight.mockReturnValue(96);
      await user.type(textarea, 'a');
      expect(textarea.style.height).toBe('96px');
      rerender(<Textarea aria-label="Comment" />);
      expect(textarea.style.height).toBe('');
      scrollHeight.mockRestore();
      supports.mockRestore();
    });

    describe('script fallback with a controlled value', () => {
      // jsdom has no layout: the content height is stubbed at 24px per line of the current value.
      beforeEach(() => {
        vi.spyOn(CSS, 'supports').mockReturnValue(false);
        vi.spyOn(HTMLTextAreaElement.prototype, 'scrollHeight', 'get').mockImplementation(function (
          this: HTMLTextAreaElement,
        ) {
          return this.value.split('\n').length * 24;
        });
      });
      afterEach(() => {
        vi.restoreAllMocks();
      });

      it('re-measures when the parent changes the value, e.g. clears it after sending', () => {
        const { rerender } = render(<Textarea aria-label="Message" autoResize value="a" onChange={() => {}} />);
        const textarea = screen.getByRole('textbox');
        expect(textarea.style.height).toBe('24px');
        rerender(<Textarea aria-label="Message" autoResize value={'a\nb\nc'} onChange={() => {}} />);
        expect(textarea.style.height).toBe('72px');
        rerender(<Textarea aria-label="Message" autoResize value="" onChange={() => {}} />);
        expect(textarea.style.height).toBe('24px');
      });

      it('keeps the height of the committed value when the parent rejects a change', async () => {
        const user = userEvent.setup();
        function SingleLine() {
          const [value, setValue] = useState('a');
          return (
            <Textarea
              aria-label="Title"
              autoResize
              value={value}
              onChange={(event) => setValue(event.target.value.replace(/\n/g, ''))}
            />
          );
        }
        render(<SingleLine />);
        const textarea = screen.getByRole('textbox');
        await user.type(textarea, '{Enter}');
        expect(textarea).toHaveValue('a');
        expect(textarea.style.height).toBe('24px');
        await user.type(textarea, 'b');
        expect(textarea).toHaveValue('ab');
        expect(textarea.style.height).toBe('24px');
      });
    });

    it('leaves the sizing to CSS where field-sizing is supported', () => {
      const supports = vi.spyOn(CSS, 'supports').mockReturnValue(true);
      render(<Textarea aria-label="Comment" autoResize />);
      expect(screen.getByRole('textbox').style.height).toBe('');
      supports.mockRestore();
    });
  });

  it('renders on the server inside a Field', () => {
    const html = renderToString(
      <Field>
        <FieldLabel>Message</FieldLabel>
        <Textarea defaultValue="Hi" maxLength={10} showCount autoResize />
      </Field>,
    );
    expect(html).toContain('nt-textarea');
    expect(html).toContain('2/10');
    const container = document.createElement('div');
    container.innerHTML = html;
    expect(container.querySelector('label')?.getAttribute('for')).toBe(container.querySelector('textarea')?.id);
    expect(container.querySelector('textarea')?.value).toBe('Hi');
  });
});
