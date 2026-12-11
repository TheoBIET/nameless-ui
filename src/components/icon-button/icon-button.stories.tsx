import { DotsThreeIcon, GearIcon, HeartIcon, MagnifyingGlassIcon, TrashIcon, XIcon } from '@getnothing/icons';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties, ReactNode } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { IconButton } from './icon-button.tsx';

const meta = {
  title: 'Components/IconButton',
  component: IconButton,
  args: { 'aria-label': 'Settings', children: <GearIcon />, onClick: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: ['solid', 'soft', 'outline', 'ghost', 'link'] },
    tone: { control: 'inline-radio', options: ['primary', 'neutral', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof IconButton>;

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
    const button = within(canvasElement).getByRole('button', { name: 'Settings' });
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
            <IconButton key={variant} {...args} variant={variant} tone={tone} aria-label={`${variant} ${tone}`} />
          ))}
        </Row>
      ))}
    </Stack>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <Row>
      <IconButton {...args} size="sm" aria-label="Small" />
      <IconButton {...args} size="md" aria-label="Medium" />
      <IconButton {...args} size="lg" aria-label="Large" />
    </Row>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const name of ['Small', 'Medium', 'Large']) {
      const { width, height } = canvas.getByRole('button', { name }).getBoundingClientRect();
      await expect(width).toBe(height);
    }
  },
};

export const States: Story = {
  render: (args) => (
    <Row>
      <IconButton {...args} aria-label="Rest" />
      <IconButton {...args} aria-label="Saving" loading />
      <IconButton {...args} aria-label="Disabled" disabled />
      <IconButton {...args} aria-label="Focusable when disabled" disabled focusableWhenDisabled />
    </Row>
  ),
};

export const Disabled: Story = {
  args: { disabled: true, 'aria-label': 'Unavailable' },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Unavailable' });
    await expect(button).toBeDisabled();
    await userEvent.click(button, { pointerEventsCheck: 0 });
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const Loading: Story = {
  args: { loading: true, 'aria-label': 'Saving' },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Saving' });
    await expect(button).toHaveAttribute('aria-busy', 'true');
    button.focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).not.toHaveBeenCalled();
    await expect(button).toHaveFocus();
  },
};

export const DarkMode: Story = {
  render: (args) => (
    <div data-nt-mode="dark" style={{ background: 'var(--nt-background)', padding: 'var(--nt-space-6)' }}>
      <Stack>
        {TONES.map((tone) => (
          <Row key={tone}>
            {VARIANTS.map((variant) => (
              <IconButton key={variant} {...args} variant={variant} tone={tone} aria-label={`${variant} ${tone}`} />
            ))}
          </Row>
        ))}
      </Stack>
    </div>
  ),
};

export const Responsive: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--nt-space-2)', maxWidth: 160 }}>
      {[HeartIcon, MagnifyingGlassIcon, DotsThreeIcon, GearIcon, XIcon, TrashIcon].map((Icon, index) => (
        <IconButton key={index} {...args} variant="outline" tone="neutral" aria-label={`Action ${index + 1}`}>
          <Icon />
        </IconButton>
      ))}
    </div>
  ),
};

export const Accessibility: Story = {
  render: (args) => (
    <Row>
      <IconButton {...args} aria-label="Delete project" tone="danger">
        <TrashIcon />
      </IconButton>
      <h2 id="fav-title" style={{ margin: 0, fontSize: 'var(--nt-text-md)' }}>
        Favourite
      </h2>
      <IconButton {...args} aria-label={undefined} aria-labelledby="fav-title" variant="outline" tone="neutral">
        <HeartIcon />
      </IconButton>
    </Row>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Delete project' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Favourite' })).toHaveFocus();
  },
};

export const Composition: Story = {
  render: (args) => (
    <Row
      style={{
        border: '1px solid var(--nt-border)',
        borderRadius: 'var(--nt-radius-lg)',
        padding: 'var(--nt-space-2) var(--nt-space-3)',
        justifyContent: 'space-between',
      }}
    >
      <strong>Project settings</strong>
      <Row style={{ gap: 'var(--nt-space-1)' }}>
        <IconButton {...args} variant="ghost" tone="neutral" size="sm" aria-label="More options">
          <DotsThreeIcon />
        </IconButton>
        <IconButton {...args} variant="ghost" tone="neutral" size="sm" aria-label="Close">
          <XIcon />
        </IconButton>
      </Row>
    </Row>
  ),
};

export const Customization: Story = {
  render: (args) => (
    <Row>
      <IconButton
        {...args}
        style={{ '--nt-button-radius': '9999px', '--nt-icon-button-size': '3rem' } as CSSProperties}
        aria-label="Round and large"
      />
      <div
        style={
          {
            '--nt-primary': 'light-dark(#0f766e, #5eead4)',
            '--nt-primary-foreground': 'light-dark(#ffffff, #042f2e)',
          } as CSSProperties
        }
        data-nt-scope=""
      >
        <IconButton {...args} aria-label="Scoped brand colour" />
      </div>
    </Row>
  ),
};

export const EdgeCases: Story = {
  render: (args) => (
    <Row>
      <IconButton {...args} variant="link" aria-label="Link variant" />
      <IconButton {...args} size="sm" loading aria-label="Small loading" />
      <div style={{ display: 'flex', width: 40 }}>
        <IconButton {...args} aria-label="Squeezed by a narrow flex parent" />
      </div>
    </Row>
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
                    <IconButton
                      key={variant}
                      {...args}
                      variant={variant}
                      tone={tone}
                      aria-label={`${variant} ${tone} ${theme} ${mode}`}
                    />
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
