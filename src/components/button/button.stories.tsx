import { ArrowRightIcon, DownloadSimpleIcon, PlusIcon, TrashIcon } from '@getnothing/icons';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Button } from './button.tsx';

const meta = {
  title: 'Components/Button',
  component: Button,
  args: { children: 'Save changes', onClick: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: ['solid', 'soft', 'outline', 'ghost', 'link'] },
    tone: { control: 'inline-radio', options: ['primary', 'neutral', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

function Row({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--nt-space-3)', ...style }}>
      {children}
    </div>
  );
}

function Stack({ children }: { children: ReactNode }) {
  return <div style={{ display: 'grid', gap: 'var(--nt-space-4)' }}>{children}</div>;
}

const VARIANTS = ['solid', 'soft', 'outline', 'ghost', 'link'] as const;
const TONES = ['primary', 'neutral', 'danger'] as const;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Save changes' });
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

export const Variants: Story = {
  render: (args) => (
    <Stack>
      {TONES.map((tone) => (
        <Row key={tone}>
          {VARIANTS.map((variant) => (
            <Button key={variant} {...args} variant={variant} tone={tone}>
              {variant} · {tone}
            </Button>
          ))}
        </Row>
      ))}
    </Stack>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <Row>
      <Button {...args} size="sm">
        Small
      </Button>
      <Button {...args} size="md">
        Medium
      </Button>
      <Button {...args} size="lg">
        Large
      </Button>
    </Row>
  ),
};

export const WithIcons: Story = {
  render: (args) => (
    <Row>
      <Button {...args} startIcon={<PlusIcon />}>
        New project
      </Button>
      <Button {...args} variant="outline" tone="neutral" endIcon={<ArrowRightIcon />}>
        Continue
      </Button>
      <Button {...args} variant="soft" startIcon={<DownloadSimpleIcon />}>
        Export
      </Button>
    </Row>
  ),
};

export const States: Story = {
  render: (args) => (
    <Row>
      <Button {...args}>Rest</Button>
      <Button {...args} loading>
        Saving
      </Button>
      <Button {...args} disabled>
        Disabled
      </Button>
      <Button {...args} disabled focusableWhenDisabled>
        Focusable when disabled
      </Button>
    </Row>
  ),
};

export const Disabled: Story = {
  args: { disabled: true, children: 'Unavailable' },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Unavailable' });
    await expect(button).toBeDisabled();
    await userEvent.click(button, { pointerEventsCheck: 0 });
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const Loading: Story = {
  args: { loading: true, children: 'Saving' },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Saving' });
    await expect(button).toHaveAttribute('aria-busy', 'true');
    button.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).not.toHaveBeenCalled();
    await expect(button).toHaveFocus();
  },
};

function SaveButton() {
  const [saving, setSaving] = useState(false);
  const save = () => {
    setSaving(true);
    setTimeout(() => setSaving(false), 2000);
  };
  return (
    <Button loading={saving} loadingLabel="Saving" onClick={save}>
      Save
    </Button>
  );
}

/**
 * Screen readers do not speak `aria-busy`. Press the button with a screen reader on: it says "Saving", then "Save" two
 * seconds later, through the shared live announcer.
 */
export const LoadingAnnouncement: Story = {
  render: () => <SaveButton />,
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Save' });
    const region = () => document.querySelector('[data-nt-announcer] [aria-live="assertive"]');
    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await waitFor(() => expect(region()).toHaveTextContent('Saving'));
    await waitFor(() => expect(region()).toHaveTextContent('Save'), { timeout: 4000 });
    await expect(button).not.toHaveAttribute('aria-busy');
  },
};

export const DarkMode: Story = {
  render: (args) => (
    <div data-nt-mode="dark" style={{ background: 'var(--nt-background)', padding: 'var(--nt-space-6)' }}>
      <Stack>
        {TONES.map((tone) => (
          <Row key={tone}>
            {VARIANTS.map((variant) => (
              <Button key={variant} {...args} variant={variant} tone={tone}>
                {variant}
              </Button>
            ))}
          </Row>
        ))}
      </Stack>
    </div>
  ),
};

export const Responsive: Story = {
  render: (args) => (
    <div style={{ maxWidth: 360, display: 'grid', gap: 'var(--nt-space-2)' }}>
      <Button {...args} fullWidth size="lg">
        Create account
      </Button>
      <Button {...args} fullWidth variant="ghost" tone="neutral">
        I already have an account
      </Button>
    </div>
  ),
};

export const Accessibility: Story = {
  render: (args) => (
    <Row>
      <Button {...args} tone="danger" startIcon={<TrashIcon />}>
        Delete project
      </Button>
      <Button {...args} asChild variant="outline" tone="neutral">
        <a href="#docs">Read the docs (link semantics)</a>
      </Button>
    </Row>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Delete project' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: /Read the docs/ })).toHaveFocus();
  },
};

export const Composition: Story = {
  render: (args) => (
    <form
      onSubmit={(event) => event.preventDefault()}
      style={{ display: 'flex', gap: 'var(--nt-space-2)', justifyContent: 'flex-end' }}
    >
      <Button {...args} variant="ghost" tone="neutral">
        Cancel
      </Button>
      <Button {...args} type="submit">
        Submit
      </Button>
    </form>
  ),
};

export const Customization: Story = {
  render: (args) => (
    <Row>
      <Button {...args} style={{ '--nt-button-radius': '9999px', '--nt-button-padding-x': '1.5rem' } as CSSProperties}>
        Pill via component tokens
      </Button>
      <div
        style={
          {
            '--nt-primary': 'light-dark(#0f766e, #5eead4)',
            '--nt-primary-foreground': 'light-dark(#ffffff, #042f2e)',
          } as CSSProperties
        }
        data-nt-scope=""
      >
        <Button {...args}>Scoped brand colour</Button>
      </div>
    </Row>
  ),
};

export const EdgeCases: Story = {
  // At 320 px the long label, which never wraps, scrolls the page sideways: UIL-139.
  parameters: { reflow: { knownIssue: 'UIL-139' } },
  render: (args) => (
    <Stack>
      <div style={{ width: 160 }}>
        <Button {...args}>A very long label that should not wrap inside the button</Button>
      </div>
      <Row>
        <Button {...args} size="sm" loading startIcon={<PlusIcon />}>
          Loading with icon
        </Button>
        <Button {...args} variant="link" disabled>
          Disabled link variant
        </Button>
      </Row>
    </Stack>
  ),
};

const THEMES = ['neutral', 'neo-brutalist', 'editorial'] as const;
const MODES = ['light', 'dark'] as const;

/** Every theme × mode at once, so the accessibility checks cover all of them. */
export const ThemeMatrix: Story = {
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(420px, 100%), 1fr))' }}>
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
              {TONES.map((tone) => (
                <Row key={tone}>
                  {VARIANTS.map((variant) => (
                    <Button key={variant} {...args} variant={variant} tone={tone}>
                      {variant}
                    </Button>
                  ))}
                </Row>
              ))}
            </Stack>
          </section>
        )),
      )}
    </div>
  ),
};
