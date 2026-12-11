import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '../button/button.tsx';
import { Field, FieldDescription, FieldError, FieldLabel } from '../field/field.tsx';
import { Label } from '../field/label.tsx';
import { Checkbox, type CheckedState } from './checkbox.tsx';

const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  args: { onCheckedChange: fn() },
  argTypes: {
    checked: { control: 'inline-radio', options: [true, false, 'indeterminate'] },
    defaultChecked: { control: 'inline-radio', options: [true, false, 'indeterminate'] },
  },
  render: (args) => (
    <Field>
      <Checkbox {...args} />
      <FieldLabel>Accept the terms</FieldLabel>
    </Field>
  ),
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

function Stack({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ display: 'grid', gap: 'var(--nt-space-4)', ...style }}>{children}</div>;
}

function Option({ label, ...props }: { label: string } & Parameters<typeof Checkbox>[0]) {
  return (
    <Field>
      <Checkbox {...props} />
      <FieldLabel>{label}</FieldLabel>
    </Field>
  );
}

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const checkbox = within(canvasElement).getByRole('checkbox', { name: 'Accept the terms' });
    await userEvent.click(checkbox);
    await expect(checkbox).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true);
    await userEvent.click(within(canvasElement).getByText('Accept the terms'));
    await expect(checkbox).not.toBeChecked();
  },
};

export const States: Story = {
  render: (args) => (
    <Stack>
      <Option {...args} label="Unchecked" />
      <Option {...args} label="Checked" defaultChecked />
      <Option {...args} label="Indeterminate" defaultChecked="indeterminate" />
      <Option {...args} label="Invalid" invalid />
      <Option {...args} label="Invalid and checked" invalid defaultChecked />
      <Option {...args} label="Disabled" disabled />
      <Option {...args} label="Disabled and checked" disabled defaultChecked />
      <Option {...args} label="Disabled and indeterminate" disabled defaultChecked="indeterminate" />
    </Stack>
  ),
};

export const Disabled: Story = {
  render: (args) => (
    <Field disabled>
      <Checkbox {...args} defaultChecked />
      <FieldLabel>Sync over mobile data</FieldLabel>
      <FieldDescription>Available on paid plans.</FieldDescription>
    </Field>
  ),
  play: async ({ canvasElement, args }) => {
    const checkbox = within(canvasElement).getByRole('checkbox', { name: 'Sync over mobile data' });
    await expect(checkbox).toBeDisabled();
    await userEvent.click(within(canvasElement).getByText('Sync over mobile data'));
    await expect(checkbox).toBeChecked();
    await expect(args.onCheckedChange).not.toHaveBeenCalled();
  },
};

export const DarkMode: Story = {
  render: (args) => (
    <div data-nt-mode="dark" style={{ background: 'var(--nt-background)', padding: 'var(--nt-space-6)' }}>
      <Stack>
        <Option {...args} label="Unchecked" />
        <Option {...args} label="Checked" defaultChecked />
        <Option {...args} label="Indeterminate" defaultChecked="indeterminate" />
        <Option {...args} label="Invalid" invalid />
        <Option {...args} label="Disabled" disabled defaultChecked />
      </Stack>
    </div>
  ),
};

export const Responsive: Story = {
  render: (args) => (
    <fieldset
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 'var(--nt-space-3) var(--nt-space-6)',
        border: 0,
        margin: 0,
        padding: 0,
        maxWidth: 480,
      }}
    >
      <legend style={{ marginBottom: 'var(--nt-space-2)', fontWeight: 'var(--nt-weight-medium)' }}>
        Notify me about
      </legend>
      {['Mentions', 'Replies', 'New followers', 'Weekly digest', 'Product news'].map((label) => (
        <Option key={label} {...args} label={label} name="notify" value={label.toLowerCase()} />
      ))}
    </fieldset>
  ),
};

export const Accessibility: Story = {
  render: (args) => (
    <Stack>
      <Option {...args} label="Email me a receipt" />
      <Label style={{ display: 'flex', alignItems: 'center', gap: 'var(--nt-space-2)' }}>
        <Checkbox /> Remember me (wrapping label)
      </Label>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const receipt = canvas.getByRole('checkbox', { name: 'Email me a receipt' });
    await userEvent.tab();
    await expect(receipt).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(receipt).toHaveAttribute('aria-checked', 'false');
    await userEvent.keyboard(' ');
    await expect(receipt).toHaveAttribute('aria-checked', 'true');
    await userEvent.tab();
    const remember = canvas.getByRole('checkbox', { name: /Remember me/ });
    await expect(remember).toHaveFocus();
    await userEvent.click(canvas.getByText(/Remember me/));
    await expect(remember).toBeChecked();
  },
};

export const FormIntegration: Story = {
  render: function Render(args) {
    const [submitted, setSubmitted] = useState<string | null>(null);
    return (
      <form
        style={{ display: 'grid', gap: 'var(--nt-space-4)', maxWidth: 420 }}
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))));
        }}
        onReset={() => setSubmitted(null)}
      >
        <Field required>
          <Checkbox {...args} name="terms" />
          <FieldLabel>I accept the terms</FieldLabel>
        </Field>
        <Field>
          <Checkbox {...args} name="newsletter" value="weekly" defaultChecked />
          <FieldLabel>Send me the weekly newsletter</FieldLabel>
        </Field>
        <div style={{ display: 'flex', gap: 'var(--nt-space-2)' }}>
          <Button type="submit">Create account</Button>
          <Button type="reset" variant="outline" tone="neutral">
            Reset
          </Button>
        </div>
        <output>{submitted ?? 'Not submitted'}</output>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const terms = canvas.getByRole('checkbox', { name: 'I accept the terms' });
    const newsletter = canvas.getByRole('checkbox', { name: 'Send me the weekly newsletter' });
    // Native validation blocks the submission and focuses the visible checkbox, not the hidden input.
    await userEvent.click(canvas.getByRole('button', { name: 'Create account' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Not submitted');
    await waitFor(() => expect(terms).toHaveFocus());
    await userEvent.keyboard(' ');
    await userEvent.click(canvas.getByRole('button', { name: 'Create account' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('{"terms":"on","newsletter":"weekly"}');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expect(terms).not.toBeChecked();
    await expect(newsletter).toBeChecked();
  },
};

const FRUITS = ['Apples', 'Pears', 'Plums'];

export const Composition: Story = {
  render: function Render() {
    const [selected, setSelected] = useState<string[]>(['Pears']);
    let allState: CheckedState = selected.length > 0 && 'indeterminate';
    if (selected.length === FRUITS.length) allState = true;
    return (
      <Stack style={{ gap: 'var(--nt-space-3)' }}>
        <Field>
          <Checkbox checked={allState} onCheckedChange={(checked) => setSelected(checked === true ? FRUITS : [])} />
          <FieldLabel>Select all fruits</FieldLabel>
        </Field>
        <Stack style={{ gap: 'var(--nt-space-3)', paddingInlineStart: 'var(--nt-space-6)' }}>
          {FRUITS.map((fruit) => (
            <Field key={fruit}>
              <Checkbox
                checked={selected.includes(fruit)}
                onCheckedChange={(checked) =>
                  setSelected((current) =>
                    checked === true ? [...current, fruit] : current.filter((f) => f !== fruit),
                  )
                }
              />
              <FieldLabel>{fruit}</FieldLabel>
            </Field>
          ))}
        </Stack>
      </Stack>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const all = canvas.getByRole('checkbox', { name: 'Select all fruits' });
    await expect(all).toHaveAttribute('aria-checked', 'mixed');
    await userEvent.click(all);
    await expect(all).toHaveAttribute('aria-checked', 'true');
    await expect(canvas.getByRole('checkbox', { name: 'Plums' })).toBeChecked();
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Apples' }));
    await expect(all).toHaveAttribute('aria-checked', 'mixed');
  },
};

export const Validation: Story = {
  render: function Render(args) {
    const [error, setError] = useState(false);
    return (
      <form
        noValidate
        style={{ display: 'grid', gap: 'var(--nt-space-4)', maxWidth: 420 }}
        onSubmit={(event) => {
          event.preventDefault();
          setError(!new FormData(event.currentTarget).has('consent'));
        }}
      >
        <Field invalid={error} required>
          <Checkbox {...args} name="consent" onCheckedChange={() => setError(false)} />
          <FieldLabel>I agree to be contacted</FieldLabel>
          <FieldDescription>We call at most once a month.</FieldDescription>
          <FieldError>Agree to be contacted to continue.</FieldError>
        </Field>
        <Button type="submit" style={{ justifySelf: 'start' }}>
          Continue
        </Button>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Continue' }));
    const checkbox = canvas.getByRole('checkbox', { name: 'I agree to be contacted' });
    await expect(checkbox).toHaveAttribute('aria-invalid', 'true');
    await waitFor(() =>
      expect(checkbox).toHaveAccessibleDescription('We call at most once a month. Agree to be contacted to continue.'),
    );
  },
};

export const Customization: Story = {
  render: (args) => (
    <Stack>
      <Field style={{ '--nt-checkbox-size': '1.5rem', '--nt-checkbox-radius': '9999px' } as CSSProperties}>
        <Checkbox {...args} defaultChecked />
        <FieldLabel>Round and larger via component tokens</FieldLabel>
      </Field>
      <Field data-nt-scope="" style={{ '--nt-primary': 'light-dark(#0f766e, #5eead4)' } as CSSProperties}>
        <Checkbox {...args} defaultChecked />
        <FieldLabel>Scoped brand colour</FieldLabel>
      </Field>
    </Stack>
  ),
};

export const EdgeCases: Story = {
  render: (args) => (
    <Stack style={{ maxWidth: 280 }}>
      <Field>
        <Checkbox {...args} defaultChecked />
        <FieldLabel>
          A very long label that wraps onto several lines keeps the checkbox aligned with its first line of text
        </FieldLabel>
        <FieldDescription>And the description lines up under the label.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Label written before the checkbox</FieldLabel>
        <Checkbox {...args} />
      </Field>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--nt-space-2)' }}>
        <Checkbox {...args} aria-label="Standalone with aria-label" />
        <span aria-hidden="true">No visible label element</span>
      </div>
    </Stack>
  ),
};

const THEMES = ['neutral', 'neo-brutalist', 'editorial'] as const;
const MODES = ['light', 'dark'] as const;

/** Every theme × mode at once, so the accessibility checks cover all of them. */
export const ThemeMatrix: Story = {
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))' }}>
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
            <Stack style={{ gap: 'var(--nt-space-3)' }}>
              <Option {...args} label="Unchecked" />
              <Option {...args} label="Checked" defaultChecked />
              <Option {...args} label="Indeterminate" defaultChecked="indeterminate" />
              <Field invalid>
                <Checkbox {...args} />
                <FieldLabel>Invalid</FieldLabel>
                <FieldError>This box is required.</FieldError>
              </Field>
              <Option {...args} label="Disabled" disabled defaultChecked />
            </Stack>
          </section>
        )),
      )}
    </div>
  ),
};
