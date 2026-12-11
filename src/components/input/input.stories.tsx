import { EnvelopeSimpleIcon, EyeIcon, EyeSlashIcon, MagnifyingGlassIcon, XIcon } from '@getnothing/icons';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '../button/button.tsx';
import { Field, FieldDescription, FieldError, FieldLabel } from '../field/field.tsx';
import { Label } from '../field/label.tsx';
import { Input } from './input.tsx';

const meta = {
  title: 'Components/Input',
  component: Input,
  args: { placeholder: 'Ada Lovelace', onChange: fn() },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    type: { control: 'select', options: ['text', 'email', 'password', 'search', 'url', 'tel', 'number'] },
  },
  render: (args) => (
    <Field style={{ maxWidth: 320 }}>
      <FieldLabel>Full name</FieldLabel>
      <Input {...args} />
    </Field>
  ),
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

function Stack({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ display: 'grid', gap: 'var(--nt-space-5)', maxWidth: 360, ...style }}>{children}</div>;
}

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Full name' });
    await userEvent.type(input, 'Grace');
    await expect(input).toHaveValue('Grace');
    await expect(args.onChange).toHaveBeenCalledTimes(5);
  },
};

export const Sizes: Story = {
  render: (args) => (
    <Stack>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Input key={size} {...args} size={size} aria-label={`Size ${size}`} placeholder={`Size ${size}`} />
      ))}
    </Stack>
  ),
};

export const WithSlots: Story = {
  render: (args) => (
    <Stack>
      <Input {...args} type="search" aria-label="Search" placeholder="Search" startSlot={<MagnifyingGlassIcon />} />
      <Input {...args} aria-label="Website" placeholder="example.com" startSlot="https://" />
      <Input
        {...args}
        aria-label="Price in US dollars"
        placeholder="0.00"
        inputMode="decimal"
        startSlot="$"
        endSlot="USD"
      />
      <Input
        {...args}
        type="email"
        aria-label="Email"
        placeholder="you@example.com"
        startSlot={<EnvelopeSimpleIcon />}
        size="lg"
      />
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const search = canvas.getByRole('searchbox', { name: 'Search' });
    await userEvent.click(search.parentElement!.querySelector('svg')!);
    await expect(search).toHaveFocus();
  },
};

export const States: Story = {
  render: (args) => (
    <Stack>
      <Field>
        <FieldLabel>Rest</FieldLabel>
        <Input {...args} />
      </Field>
      <Field invalid>
        <FieldLabel>Invalid</FieldLabel>
        <Input {...args} defaultValue="ada@" />
        <FieldError>Enter a complete email address.</FieldError>
      </Field>
      <Field>
        <FieldLabel>Read-only</FieldLabel>
        <Input {...args} readOnly defaultValue="ADA-1815" />
      </Field>
      <Field disabled>
        <FieldLabel>Disabled</FieldLabel>
        <Input {...args} defaultValue="Locked" />
      </Field>
      <Field required>
        <FieldLabel>Required</FieldLabel>
        <Input {...args} />
        <FieldDescription>The asterisk is decorative; the input is natively required.</FieldDescription>
      </Field>
    </Stack>
  ),
};

export const Disabled: Story = {
  render: (args) => (
    <Field disabled style={{ maxWidth: 320 }}>
      <FieldLabel>Workspace</FieldLabel>
      <Input {...args} defaultValue="nothing" />
    </Field>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Workspace' });
    await expect(input).toBeDisabled();
    await userEvent.tab();
    await expect(input).not.toHaveFocus();
  },
};

export const Validation: Story = {
  render: function Render(args) {
    const [error, setError] = useState<string | null>(null);
    return (
      <form
        noValidate
        style={{ display: 'grid', gap: 'var(--nt-space-3)', maxWidth: 360 }}
        onSubmit={(event) => {
          event.preventDefault();
          const value = new FormData(event.currentTarget).get('email');
          setError(typeof value === 'string' && value.includes('@') ? null : 'Enter an email address with an @.');
        }}
      >
        <Field invalid={error !== null} required>
          <FieldLabel>Email</FieldLabel>
          <Input {...args} type="email" name="email" placeholder="you@example.com" />
          <FieldDescription>We only use it to sign you in.</FieldDescription>
          <FieldError>{error}</FieldError>
        </Field>
        <Button type="submit" style={{ justifySelf: 'start' }}>
          Continue
        </Button>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Email' });
    await userEvent.type(input, 'ada');
    await userEvent.click(canvas.getByRole('button', { name: 'Continue' }));
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await waitFor(() =>
      expect(input).toHaveAccessibleDescription('We only use it to sign you in. Enter an email address with an @.'),
    );
  },
};

export const DarkMode: Story = {
  render: (args) => (
    <div data-nt-mode="dark" style={{ background: 'var(--nt-background)', padding: 'var(--nt-space-6)' }}>
      <Stack>
        <Field>
          <FieldLabel>Search</FieldLabel>
          <Input {...args} type="search" placeholder="Search" startSlot={<MagnifyingGlassIcon />} />
        </Field>
        <Field invalid>
          <FieldLabel>Email</FieldLabel>
          <Input {...args} defaultValue="ada@" />
          <FieldError>Enter a complete email address.</FieldError>
        </Field>
        <Field disabled>
          <FieldLabel>Disabled</FieldLabel>
          <Input {...args} />
        </Field>
      </Stack>
    </div>
  ),
};

export const Responsive: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--nt-space-3)', alignItems: 'end' }}>
      <Field style={{ flex: '1 1 14rem' }}>
        <FieldLabel>First name</FieldLabel>
        <Input {...args} autoComplete="given-name" />
      </Field>
      <Field style={{ flex: '1 1 14rem' }}>
        <FieldLabel>Last name</FieldLabel>
        <Input {...args} autoComplete="family-name" placeholder="Lovelace" />
      </Field>
    </div>
  ),
};

function PasswordInput(props: { name: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <Input
      {...props}
      type={visible ? 'text' : 'password'}
      autoComplete="current-password"
      endSlot={
        <Button
          variant="ghost"
          tone="neutral"
          size="sm"
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
          startIcon={visible ? <EyeSlashIcon /> : <EyeIcon />}
        />
      }
    />
  );
}

export const Accessibility: Story = {
  render: () => (
    <Stack>
      <Field required>
        <FieldLabel>Password</FieldLabel>
        <PasswordInput name="password" />
        <FieldDescription>At least 12 characters.</FieldDescription>
      </Field>
      <div style={{ display: 'grid', gap: 'var(--nt-space-1-5)' }}>
        <Label htmlFor="standalone-city">City (standalone Label)</Label>
        <Input id="standalone-city" />
      </div>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const password = canvas.getByLabelText(/^Password/);
    await expect(password).toBeRequired();
    await expect(password).toHaveAccessibleDescription('At least 12 characters.');
    await userEvent.tab();
    await expect(password).toHaveFocus();
    await userEvent.tab();
    const reveal = canvas.getByRole('button', { name: 'Show password' });
    await expect(reveal).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(password).toHaveAttribute('type', 'text');
    await userEvent.click(canvas.getByText(/City/));
    await expect(canvas.getByRole('textbox', { name: /City/ })).toHaveFocus();
  },
};

export const Composition: Story = {
  render: function Render(args) {
    const [query, setQuery] = useState('');
    return (
      <form
        role="search"
        onSubmit={(event) => event.preventDefault()}
        style={{ display: 'flex', gap: 'var(--nt-space-2)' }}
      >
        <Input
          {...args}
          type="search"
          aria-label="Search the docs"
          placeholder="Search the docs"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          startSlot={<MagnifyingGlassIcon />}
          endSlot={
            query === '' ? undefined : (
              <Button
                variant="ghost"
                tone="neutral"
                size="sm"
                aria-label="Clear search"
                onClick={() => setQuery('')}
                startIcon={<XIcon />}
              />
            )
          }
          style={{ flex: 1 }}
        />
        <Button type="submit">Search</Button>
      </form>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('searchbox', { name: 'Search the docs' });
    await userEvent.type(input, 'dialog');
    await userEvent.click(canvas.getByRole('button', { name: 'Clear search' }));
    await expect(input).toHaveValue('');
  },
};

export const Customization: Story = {
  render: (args) => (
    <Stack>
      <Input
        {...args}
        aria-label="Pill input"
        placeholder="Pill via component tokens"
        style={{ '--nt-input-radius': '9999px', '--nt-input-padding-x': '1.25rem' } as CSSProperties}
      />
      <div data-nt-scope="" style={{ '--nt-primary': 'light-dark(#0f766e, #5eead4)' } as CSSProperties}>
        <Input {...args} aria-label="Scoped brand colour" placeholder="Scoped focus colour" />
      </div>
    </Stack>
  ),
};

export const EdgeCases: Story = {
  render: (args) => (
    <Stack>
      <div style={{ width: 180 }}>
        <Input
          {...args}
          aria-label="Narrow"
          defaultValue="A very long value that scrolls inside a narrow input"
          startSlot={<MagnifyingGlassIcon />}
          endSlot="units"
        />
      </div>
      <Field invalid disabled>
        <FieldLabel>Invalid and disabled</FieldLabel>
        <Input {...args} defaultValue="Both" />
        <FieldError>Shown even while disabled.</FieldError>
      </Field>
      <Field>
        <FieldLabel>Own id</FieldLabel>
        <Input {...args} id="input-own-id" type="number" placeholder="42" />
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
                <FieldLabel>Name</FieldLabel>
                <Input {...args} />
                <FieldDescription>As on your passport.</FieldDescription>
              </Field>
              <Field invalid>
                <FieldLabel>Email</FieldLabel>
                <Input {...args} defaultValue="ada@" startSlot={<EnvelopeSimpleIcon />} />
                <FieldError>Enter a complete email address.</FieldError>
              </Field>
              <Field disabled>
                <FieldLabel>Disabled</FieldLabel>
                <Input {...args} defaultValue="Locked" />
              </Field>
            </Stack>
          </section>
        )),
      )}
    </div>
  ),
};
