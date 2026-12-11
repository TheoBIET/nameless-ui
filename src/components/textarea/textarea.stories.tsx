import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '../button/button.tsx';
import { Field, FieldDescription, FieldError, FieldLabel } from '../field/field.tsx';
import { Label } from '../field/label.tsx';
import { Textarea } from './textarea.tsx';

const meta = {
  title: 'Components/Textarea',
  component: Textarea,
  args: { placeholder: 'Tell us what happened', onChange: fn() },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    rows: { control: { type: 'number', min: 1, max: 12 } },
    maxRows: { control: { type: 'number', min: 1, max: 20 } },
    maxLength: { control: { type: 'number', min: 1 } },
  },
  render: (args) => (
    <Field style={{ maxWidth: 420 }}>
      <FieldLabel>Message</FieldLabel>
      <Textarea {...args} />
    </Field>
  ),
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

function Stack({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ display: 'grid', gap: 'var(--nt-space-5)', maxWidth: 420, ...style }}>{children}</div>;
}

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const textarea = within(canvasElement).getByRole('textbox', { name: 'Message' });
    await userEvent.type(textarea, 'Hi{Enter}there');
    await expect(textarea).toHaveValue('Hi\nthere');
    await expect(args.onChange).toHaveBeenCalledTimes(8);
  },
};

export const Sizes: Story = {
  render: (args) => (
    <Stack>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Textarea key={size} {...args} size={size} rows={2} aria-label={`Size ${size}`} placeholder={`Size ${size}`} />
      ))}
    </Stack>
  ),
};

export const States: Story = {
  render: (args) => (
    <Stack>
      <Field>
        <FieldLabel>Rest</FieldLabel>
        <Textarea {...args} />
      </Field>
      <Field invalid>
        <FieldLabel>Invalid</FieldLabel>
        <Textarea {...args} defaultValue="no" />
        <FieldError>Tell us a little more, at least 20 characters.</FieldError>
      </Field>
      <Field>
        <FieldLabel>Read-only</FieldLabel>
        <Textarea {...args} readOnly defaultValue={'Deployed v2.4.0 to production.\nNo incidents.'} />
      </Field>
      <Field disabled>
        <FieldLabel>Disabled</FieldLabel>
        <Textarea {...args} defaultValue="Locked while the review is pending." />
      </Field>
      <Field required>
        <FieldLabel>Required</FieldLabel>
        <Textarea {...args} />
        <FieldDescription>The asterisk is decorative; the textarea is natively required.</FieldDescription>
      </Field>
    </Stack>
  ),
};

export const Disabled: Story = {
  render: (args) => (
    <Field disabled style={{ maxWidth: 420 }}>
      <FieldLabel>Notes</FieldLabel>
      <Textarea {...args} defaultValue="Locked" />
    </Field>
  ),
  play: async ({ canvasElement }) => {
    const textarea = within(canvasElement).getByRole('textbox', { name: 'Notes' });
    await expect(textarea).toBeDisabled();
    await userEvent.tab();
    await expect(textarea).not.toHaveFocus();
  },
};

export const AutoResize: Story = {
  args: { autoResize: true, rows: 2, maxRows: 6, placeholder: 'Type a few lines' },
  render: (args) => (
    <Field style={{ maxWidth: 420 }}>
      <FieldLabel>Comment</FieldLabel>
      <Textarea {...args} />
      <FieldDescription>Grows from 2 to 6 lines, then scrolls.</FieldDescription>
    </Field>
  ),
  play: async ({ canvasElement }) => {
    const textarea = within(canvasElement).getByRole('textbox', { name: 'Comment' });
    const start = textarea.getBoundingClientRect().height;
    await userEvent.type(textarea, 'one{Enter}two{Enter}three{Enter}four');
    await waitFor(() => expect(textarea.getBoundingClientRect().height).toBeGreaterThan(start));
    const grown = textarea.getBoundingClientRect().height;
    await userEvent.type(textarea, '{Enter}five{Enter}six{Enter}seven{Enter}eight{Enter}nine');
    // Capped at six lines: it scrolls instead of growing.
    await waitFor(() => expect(textarea.scrollHeight).toBeGreaterThan(textarea.clientHeight));
    const capped = textarea.getBoundingClientRect().height;
    await expect(capped).toBeGreaterThan(grown);
    await userEvent.clear(textarea);
    await waitFor(() => expect(textarea.getBoundingClientRect().height).toBe(start));
  },
};

export const CharacterCount: Story = {
  render: (args) => (
    <Stack>
      <Field>
        <FieldLabel>Bio</FieldLabel>
        <Textarea {...args} name="bio" maxLength={160} showCount placeholder="A line or two about you" />
        <FieldDescription>Shown on your public profile.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Notes</FieldLabel>
        <Textarea {...args} showCount placeholder="No limit, just a count" />
      </Field>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bio = canvas.getByRole('textbox', { name: 'Bio' });
    await expect(bio).toHaveAccessibleDescription('Shown on your public profile. 160 characters left');
    await userEvent.type(bio, 'Engineer');
    await expect(canvas.getByText('8/160')).toBeVisible();
    await expect(bio).toHaveAccessibleDescription('Shown on your public profile. 152 characters left');
  },
};

export const Validation: Story = {
  render: function Render(args) {
    const [error, setError] = useState<string | null>(null);
    return (
      <form
        noValidate
        style={{ display: 'grid', gap: 'var(--nt-space-3)', maxWidth: 420 }}
        onSubmit={(event) => {
          event.preventDefault();
          const value = new FormData(event.currentTarget).get('reason');
          setError(typeof value === 'string' && value.trim().length >= 20 ? null : 'Write at least 20 characters.');
        }}
      >
        <Field invalid={error !== null} required>
          <FieldLabel>Reason for the refund</FieldLabel>
          <Textarea {...args} name="reason" maxLength={300} showCount />
          <FieldDescription>It helps us improve.</FieldDescription>
          <FieldError>{error}</FieldError>
        </Field>
        <Button type="submit" style={{ justifySelf: 'start' }}>
          Send request
        </Button>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByRole('textbox', { name: 'Reason for the refund' });
    await userEvent.type(textarea, 'Too short');
    await userEvent.click(canvas.getByRole('button', { name: 'Send request' }));
    await expect(textarea).toHaveAttribute('aria-invalid', 'true');
    await waitFor(() =>
      expect(textarea).toHaveAccessibleDescription(
        'It helps us improve. Write at least 20 characters. 291 characters left',
      ),
    );
  },
};

export const DarkMode: Story = {
  render: (args) => (
    <div data-nt-mode="dark" style={{ background: 'var(--nt-background)', padding: 'var(--nt-space-6)' }}>
      <Stack>
        <Field>
          <FieldLabel>Message</FieldLabel>
          <Textarea {...args} maxLength={200} showCount />
        </Field>
        <Field invalid>
          <FieldLabel>Reason</FieldLabel>
          <Textarea {...args} defaultValue="no" />
          <FieldError>Tell us a little more.</FieldError>
        </Field>
        <Field disabled>
          <FieldLabel>Disabled</FieldLabel>
          <Textarea {...args} />
        </Field>
      </Stack>
    </div>
  ),
};

export const Responsive: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--nt-space-3)' }}>
      <Field style={{ flex: '1 1 16rem' }}>
        <FieldLabel>Shipping address</FieldLabel>
        <Textarea {...args} autoComplete="shipping street-address" placeholder="" autoResize rows={2} />
      </Field>
      <Field style={{ flex: '1 1 16rem' }}>
        <FieldLabel>Billing address</FieldLabel>
        <Textarea {...args} autoComplete="billing street-address" placeholder="" autoResize rows={2} />
      </Field>
    </div>
  ),
};

export const Accessibility: Story = {
  render: (args) => (
    <Stack>
      <Field required>
        <FieldLabel>Feedback</FieldLabel>
        <Textarea {...args} maxLength={100} showCount />
        <FieldDescription>Enter inserts a new line.</FieldDescription>
      </Field>
      <div style={{ display: 'grid', gap: 'var(--nt-space-1-5)' }}>
        <Label htmlFor="standalone-notes">Notes (standalone Label)</Label>
        <Textarea {...args} id="standalone-notes" />
      </div>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const feedback = canvas.getByLabelText(/^Feedback/);
    await expect(feedback).toBeRequired();
    await expect(feedback).toHaveAccessibleDescription('Enter inserts a new line. 100 characters left');
    await userEvent.tab();
    await expect(feedback).toHaveFocus();
    await userEvent.keyboard('Line{Enter}');
    await expect(feedback).toHaveValue('Line\n');
    await userEvent.tab();
    await expect(canvas.getByRole('textbox', { name: /Notes/ })).toHaveFocus();
    await userEvent.click(canvas.getByText(/Notes \(standalone/));
    await expect(canvas.getByRole('textbox', { name: /Notes/ })).toHaveFocus();
  },
};

export const Composition: Story = {
  render: function Render(args) {
    const [comment, setComment] = useState('');
    const [posted, setPosted] = useState<string[]>([]);
    return (
      <form
        style={{ display: 'grid', gap: 'var(--nt-space-3)', maxWidth: 420 }}
        onSubmit={(event) => {
          event.preventDefault();
          if (comment.trim() === '') return;
          setPosted((current) => [...current, comment]);
          setComment('');
        }}
      >
        <ul aria-label="Comments" style={{ margin: 0, paddingInlineStart: 'var(--nt-space-5)' }}>
          {posted.map((text, index) => (
            <li key={index} style={{ whiteSpace: 'pre-wrap' }}>
              {text}
            </li>
          ))}
        </ul>
        <Field>
          <FieldLabel>Add a comment</FieldLabel>
          <Textarea
            {...args}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            autoResize
            rows={2}
            maxRows={8}
            maxLength={500}
            showCount
          />
        </Field>
        <Button type="submit" style={{ justifySelf: 'end' }}>
          Comment
        </Button>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByRole('textbox', { name: 'Add a comment' });
    await userEvent.type(textarea, 'Looks good');
    await expect(canvas.getByText('10/500')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Comment' }));
    await expect(textarea).toHaveValue('');
    await expect(canvas.getByText('0/500')).toBeVisible();
    await expect(within(canvas.getByRole('list', { name: 'Comments' })).getByText('Looks good')).toBeVisible();
  },
};

export const Customization: Story = {
  render: (args) => (
    <Stack>
      <Textarea
        {...args}
        aria-label="Monospace"
        placeholder="Monospace, square corners, via component tokens"
        style={
          {
            '--nt-textarea-radius': '0',
            '--nt-textarea-padding-y': 'var(--nt-space-3)',
            fontFamily: 'var(--nt-font-family-mono)',
          } as CSSProperties
        }
      />
      <div data-nt-scope="" style={{ '--nt-primary': 'light-dark(#0f766e, #5eead4)' } as CSSProperties}>
        <Textarea {...args} aria-label="Scoped brand colour" placeholder="Scoped focus colour" />
      </div>
    </Stack>
  ),
};

export const EdgeCases: Story = {
  render: (args) => (
    <Stack>
      <div style={{ width: 180 }}>
        <Textarea
          {...args}
          aria-label="Narrow"
          defaultValue="A very long unbroken value: https://example.com/a/very/long/path/that/has/to/wrap"
          showCount
        />
      </div>
      <Field invalid disabled>
        <FieldLabel>Invalid and disabled</FieldLabel>
        <Textarea {...args} defaultValue="Both" />
        <FieldError>Shown even while disabled.</FieldError>
      </Field>
      <Field>
        <FieldLabel>Over the limit (controlled)</FieldLabel>
        <Textarea {...args} value="This value is longer than its limit" onChange={() => {}} maxLength={20} showCount />
      </Field>
      <Field>
        <FieldLabel>One row, auto-resize</FieldLabel>
        <Textarea {...args} id="textarea-own-id" rows={1} autoResize />
      </Field>
    </Stack>
  ),
};

const THEMES = ['neutral', 'neo-brutalist', 'editorial'] as const;
const MODES = ['light', 'dark'] as const;

/** Every theme × mode at once, so the accessibility checks cover all of them. */
export const ThemeMatrix: Story = {
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))' }}>
      {THEMES.flatMap((theme) =>
        MODES.map((mode) => (
          <section
            key={`${theme}-${mode}`}
            data-nt-theme={theme}
            data-nt-mode={mode}
            aria-label={`${theme} ${mode}`}
            style={{ padding: 'var(--nt-space-6)', background: 'var(--nt-background)', color: 'var(--nt-text)' }}
          >
            <p
              style={{ margin: '0 0 var(--nt-space-3)', fontSize: 'var(--nt-text-sm)', color: 'var(--nt-text-muted)' }}
            >
              {theme} · {mode}
            </p>
            <Stack>
              <Field required>
                <FieldLabel>Message</FieldLabel>
                <Textarea {...args} rows={2} maxLength={200} showCount />
                <FieldDescription>We answer within two days.</FieldDescription>
              </Field>
              <Field invalid>
                <FieldLabel>Reason</FieldLabel>
                <Textarea {...args} rows={2} defaultValue="no" />
                <FieldError>Tell us a little more.</FieldError>
              </Field>
              <Field disabled>
                <FieldLabel>Disabled</FieldLabel>
                <Textarea {...args} rows={2} defaultValue="Locked" />
              </Field>
            </Stack>
          </section>
        )),
      )}
    </div>
  ),
};
