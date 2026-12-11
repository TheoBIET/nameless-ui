import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '../button/button.tsx';
import { Field, FieldDescription, FieldError, FieldLabel } from '../field/field.tsx';
import { Label } from '../field/label.tsx';
import { Switch } from './switch.tsx';

const meta = {
  title: 'Components/Switch',
  component: Switch,
  args: { onCheckedChange: fn() },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
  render: (args) => (
    <Field>
      <Switch {...args} />
      <FieldLabel>Wi-Fi</FieldLabel>
    </Field>
  ),
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

function Stack({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ display: 'grid', gap: 'var(--nt-space-4)', ...style }}>{children}</div>;
}

function Setting({ label, ...props }: { label: string } & Parameters<typeof Switch>[0]) {
  return (
    <Field>
      <Switch {...props} />
      <FieldLabel>{label}</FieldLabel>
    </Field>
  );
}

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const control = within(canvasElement).getByRole('switch', { name: 'Wi-Fi' });
    await userEvent.click(control);
    await expect(control).toBeChecked();
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true);
    await userEvent.click(within(canvasElement).getByText('Wi-Fi'));
    await expect(control).not.toBeChecked();
  },
};

export const Sizes: Story = {
  render: (args) => (
    <Stack>
      <Setting {...args} size="sm" label="Small" defaultChecked />
      <Setting {...args} size="md" label="Medium" defaultChecked />
    </Stack>
  ),
};

export const States: Story = {
  render: (args) => (
    <Stack>
      <Setting {...args} label="Off" />
      <Setting {...args} label="On" defaultChecked />
      <Setting {...args} label="Invalid" invalid />
      <Setting {...args} label="Invalid and on" invalid defaultChecked />
      <Setting {...args} label="Disabled" disabled />
      <Setting {...args} label="Disabled and on" disabled defaultChecked />
    </Stack>
  ),
};

export const Disabled: Story = {
  render: (args) => (
    <Field disabled>
      <Switch {...args} defaultChecked />
      <FieldLabel>Automatic updates</FieldLabel>
      <FieldDescription>Managed by your organisation.</FieldDescription>
    </Field>
  ),
  play: async ({ canvasElement, args }) => {
    const control = within(canvasElement).getByRole('switch', { name: 'Automatic updates' });
    await expect(control).toBeDisabled();
    await userEvent.click(within(canvasElement).getByText('Automatic updates'));
    await expect(control).toBeChecked();
    await expect(args.onCheckedChange).not.toHaveBeenCalled();
  },
};

export const DarkMode: Story = {
  render: (args) => (
    <div data-nt-mode="dark" style={{ background: 'var(--nt-background)', padding: 'var(--nt-space-6)' }}>
      <Stack>
        <Setting {...args} label="Off" />
        <Setting {...args} label="On" defaultChecked />
        <Setting {...args} label="Invalid" invalid />
        <Setting {...args} label="Disabled" disabled defaultChecked />
      </Stack>
    </div>
  ),
};

export const Responsive: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--nt-space-3)', maxWidth: 420 }}>
      {['Email notifications', 'Push notifications', 'Weekly summary'].map((label) => (
        <Label
          key={label}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 'var(--nt-space-4)',
            padding: 'var(--nt-space-3) 0',
            borderBottom: 'var(--nt-border-width) solid var(--nt-border)',
          }}
        >
          {label}
          <Switch {...args} />
        </Label>
      ))}
    </div>
  ),
};

export const Accessibility: Story = {
  render: (args) => (
    <Stack>
      <Setting {...args} label="Bluetooth" />
      <Label style={{ display: 'flex', alignItems: 'center', gap: 'var(--nt-space-2)' }}>
        <Switch /> Airplane mode (wrapping label)
      </Label>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bluetooth = canvas.getByRole('switch', { name: 'Bluetooth' });
    await userEvent.tab();
    await expect(bluetooth).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(bluetooth).toHaveAttribute('aria-checked', 'true');
    await userEvent.keyboard('{Enter}');
    await expect(bluetooth).toHaveAttribute('aria-checked', 'false');
    await userEvent.tab();
    const airplane = canvas.getByRole('switch', { name: /Airplane mode/ });
    await expect(airplane).toHaveFocus();
    await userEvent.click(canvas.getByText(/Airplane mode/));
    await expect(airplane).toBeChecked();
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
          <Switch {...args} name="beta" />
          <FieldLabel>Join the beta</FieldLabel>
        </Field>
        <Field>
          <Switch {...args} name="telemetry" value="anonymous" defaultChecked />
          <FieldLabel>Share anonymous usage data</FieldLabel>
        </Field>
        <div style={{ display: 'flex', gap: 'var(--nt-space-2)' }}>
          <Button type="submit">Save</Button>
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
    const beta = canvas.getByRole('switch', { name: 'Join the beta' });
    const telemetry = canvas.getByRole('switch', { name: 'Share anonymous usage data' });
    // Native validation blocks the submission and focuses the visible switch, not the hidden input.
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Not submitted');
    await waitFor(() => expect(beta).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('{"beta":"on","telemetry":"anonymous"}');
    await userEvent.click(telemetry);
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expect(beta).not.toBeChecked();
    await expect(telemetry).toBeChecked();
  },
};

export const Composition: Story = {
  render: function Render() {
    const [dark, setDark] = useState(false);
    return (
      <div
        data-nt-mode={dark ? 'dark' : 'light'}
        style={{
          display: 'grid',
          gap: 'var(--nt-space-3)',
          maxWidth: 360,
          padding: 'var(--nt-space-5)',
          borderRadius: 'var(--nt-radius-surface)',
          background: 'var(--nt-background)',
          color: 'var(--nt-text)',
          border: 'var(--nt-border-width) solid var(--nt-border)',
        }}
      >
        <Field>
          <Switch checked={dark} onCheckedChange={setDark} />
          <FieldLabel>Dark preview</FieldLabel>
          <FieldDescription>Applies to this card only.</FieldDescription>
        </Field>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const control = within(canvasElement).getByRole('switch', { name: 'Dark preview' });
    await userEvent.click(control);
    await expect(control.closest('[data-nt-mode]')).toHaveAttribute('data-nt-mode', 'dark');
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
          setError(!new FormData(event.currentTarget).has('backup'));
        }}
      >
        <Field invalid={error} required>
          <Switch {...args} name="backup" onCheckedChange={() => setError(false)} />
          <FieldLabel>Daily backups</FieldLabel>
          <FieldDescription>Required on production workspaces.</FieldDescription>
          <FieldError>Turn on daily backups to continue.</FieldError>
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
    const control = canvas.getByRole('switch', { name: 'Daily backups' });
    await expect(control).toHaveAttribute('aria-invalid', 'true');
    await waitFor(() =>
      expect(control).toHaveAccessibleDescription(
        'Required on production workspaces. Turn on daily backups to continue.',
      ),
    );
  },
};

export const Customization: Story = {
  render: (args) => (
    <Stack>
      <Field style={{ '--nt-switch-width': '3rem', '--nt-switch-height': '1.5rem' } as CSSProperties}>
        <Switch {...args} defaultChecked />
        <FieldLabel>Larger via component tokens</FieldLabel>
      </Field>
      <Field data-nt-scope="" style={{ '--nt-primary': 'light-dark(#0f766e, #5eead4)' } as CSSProperties}>
        <Switch {...args} defaultChecked />
        <FieldLabel>Scoped brand colour</FieldLabel>
      </Field>
    </Stack>
  ),
};

export const EdgeCases: Story = {
  render: (args) => (
    <Stack style={{ maxWidth: 280 }}>
      <Field>
        <Switch {...args} defaultChecked />
        <FieldLabel>
          A very long label that wraps onto several lines keeps the switch aligned with its first line of text
        </FieldLabel>
        <FieldDescription>And the description lines up under the label.</FieldDescription>
      </Field>
      <div dir="rtl">
        <Field>
          <Switch {...args} defaultChecked />
          <FieldLabel>Right-to-left</FieldLabel>
        </Field>
      </div>
      <Switch {...args} aria-label="Standalone with aria-label" size="sm" />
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
              <Setting {...args} label="Off" />
              <Setting {...args} label="On" defaultChecked />
              <Setting {...args} label="Small" size="sm" defaultChecked />
              <Field invalid>
                <Switch {...args} />
                <FieldLabel>Invalid</FieldLabel>
                <FieldError>Turn this on to continue.</FieldError>
              </Field>
              <Setting {...args} label="Disabled" disabled defaultChecked />
            </Stack>
          </section>
        )),
      )}
    </div>
  ),
};
