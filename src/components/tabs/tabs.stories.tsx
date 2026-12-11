import { BellIcon, GearIcon, UserIcon } from '@getnothing/icons';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { Button } from '../button/button.tsx';
import { Tabs, TabsContent, TabsList, TabsTrigger, type TabsProps } from './tabs.tsx';

const meta = {
  title: 'Components/Tabs',
  component: Tabs,
  args: { defaultValue: 'overview', onValueChange: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: ['underline', 'pills', 'enclosed'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    activationMode: { control: 'inline-radio', options: ['automatic', 'manual'] },
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

const SECTIONS = [
  { value: 'overview', label: 'Overview', body: 'Key figures and the latest changes to the project.' },
  { value: 'activity', label: 'Activity', body: 'Everything that happened, newest first.' },
  { value: 'settings', label: 'Settings', body: 'Name, visibility and danger zone.' },
] as const;

function Example({ label = 'Project', ...props }: TabsProps & { label?: string }) {
  return (
    <Tabs {...props}>
      <TabsList aria-label={label}>
        {SECTIONS.map((section) => (
          <TabsTrigger key={section.value} value={section.value}>
            {section.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {SECTIONS.map((section) => (
        <TabsContent key={section.value} value={section.value}>
          <p style={{ margin: 0 }}>{section.body}</p>
        </TabsContent>
      ))}
    </Tabs>
  );
}

function Stack({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ display: 'grid', gap: 'var(--nt-space-8)', ...style }}>{children}</div>;
}

const VARIANTS = ['underline', 'pills', 'enclosed'] as const;

export const Default: Story = {
  render: (args) => <Example {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('tab', { name: 'Activity' }));
    await expect(canvas.getByRole('tabpanel', { name: 'Activity' })).toBeVisible();
    await expect(args.onValueChange).toHaveBeenCalledWith('activity');
  },
};

export const Variants: Story = {
  render: (args) => (
    <Stack>
      {VARIANTS.map((variant) => (
        <Example key={variant} {...args} variant={variant} label={`${variant} example`} />
      ))}
    </Stack>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <Stack>
      <Example {...args} size="sm" variant="enclosed" label="Small" />
      <Example {...args} size="md" variant="enclosed" label="Medium" />
    </Stack>
  ),
};

export const Vertical: Story = {
  args: { orientation: 'vertical', variant: 'pills' },
  render: (args) => <Example {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('tab', { name: 'Overview' }));
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('tab', { name: 'Activity' })).toHaveAttribute('aria-selected', 'true');
  },
};

export const States: Story = {
  render: (args) => (
    <Tabs {...args}>
      <TabsList aria-label="States">
        <TabsTrigger value="overview">Selected</TabsTrigger>
        <TabsTrigger value="rest">Rest</TabsTrigger>
        <TabsTrigger value="disabled" disabled>
          Disabled
        </TabsTrigger>
      </TabsList>
      <TabsContent value="overview">The selected panel.</TabsContent>
      <TabsContent value="rest">Another panel.</TabsContent>
      <TabsContent value="disabled">Unreachable.</TabsContent>
    </Tabs>
  ),
};

export const Disabled: Story = {
  render: (args) => (
    <Tabs {...args}>
      <TabsList aria-label="Billing">
        <TabsTrigger value="overview">Plan</TabsTrigger>
        <TabsTrigger value="invoices" disabled>
          Invoices
        </TabsTrigger>
        <TabsTrigger value="usage">Usage</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Plan panel.</TabsContent>
      <TabsContent value="invoices">Invoices panel.</TabsContent>
      <TabsContent value="usage">Usage panel.</TabsContent>
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const disabled = canvas.getByRole('tab', { name: 'Invoices' });
    await expect(disabled).toBeDisabled();
    await userEvent.click(canvas.getByRole('tab', { name: 'Plan' }));
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: 'Usage' })).toHaveFocus();
  },
};

export const ManualActivation: Story = {
  args: { activationMode: 'manual' },
  render: (args) => <Example {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('tab', { name: 'Overview' }));
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('tab', { name: 'Activity' })).toHaveAttribute('aria-selected', 'true');
  },
};

export const DarkMode: Story = {
  render: (args) => (
    <div
      data-nt-mode="dark"
      style={{ background: 'var(--nt-background)', color: 'var(--nt-text)', padding: 'var(--nt-space-6)' }}
    >
      <Stack>
        {VARIANTS.map((variant) => (
          <Example key={variant} {...args} variant={variant} label={`${variant} dark`} />
        ))}
      </Stack>
    </div>
  ),
};

export const Responsive: Story = {
  render: (args) => (
    <div style={{ maxWidth: 320 }}>
      <Tabs {...args} defaultValue="t3">
        <TabsList aria-label="Many sections">
          {Array.from({ length: 8 }, (_, index) => (
            <TabsTrigger key={index} value={`t${index}`}>
              Section {index + 1}
            </TabsTrigger>
          ))}
        </TabsList>
        {Array.from({ length: 8 }, (_, index) => (
          <TabsContent key={index} value={`t${index}`}>
            The list scrolls horizontally; panel {index + 1}.
          </TabsContent>
        ))}
      </Tabs>
    </div>
  ),
};

export const Accessibility: Story = {
  render: (args) => <Example {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole('tab', { name: 'Overview' })).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(canvas.getByRole('tab', { name: 'Settings' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: 'Overview' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('tabpanel', { name: 'Overview' })).toHaveFocus();
  },
};

export const Composition: Story = {
  render: function Render(args) {
    const [value, setValue] = useState('profile');
    return (
      <Tabs {...args} value={value} onValueChange={setValue} variant="pills">
        <TabsList aria-label="Account">
          <TabsTrigger value="profile">
            <UserIcon aria-hidden="true" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <BellIcon aria-hidden="true" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="advanced">
            <GearIcon aria-hidden="true" />
            Advanced
          </TabsTrigger>
        </TabsList>
        <TabsContent value="profile">
          <p style={{ marginTop: 0 }}>Controlled: the value lives in the parent.</p>
          <Button variant="outline" tone="neutral" onClick={() => setValue('notifications')}>
            Next: notifications
          </Button>
        </TabsContent>
        <TabsContent value="notifications">Notification preferences.</TabsContent>
        <TabsContent value="advanced">Advanced settings.</TabsContent>
      </Tabs>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Next: notifications' }));
    await expect(canvas.getByRole('tab', { name: 'Notifications' })).toHaveAttribute('aria-selected', 'true');
  },
};

export const Customization: Story = {
  render: (args) => (
    <Stack>
      <Example
        {...args}
        label="Thick accent"
        style={
          {
            '--nt-tabs-indicator-thickness': '4px',
            '--nt-tabs-indicator-color': 'var(--nt-danger)',
            '--nt-tabs-list-gap': 'var(--nt-space-4)',
          } as CSSProperties
        }
      />
      <Example
        {...args}
        variant="pills"
        label="Round pills"
        style={{ '--nt-tabs-indicator-radius': '9999px', '--nt-tabs-trigger-radius': '9999px' } as CSSProperties}
      />
    </Stack>
  ),
};

export const EdgeCases: Story = {
  render: (args) => (
    <Stack>
      <Tabs {...args} defaultValue="long">
        <TabsList aria-label="Long labels">
          <TabsTrigger value="long">A very long tab label that keeps its line</TabsTrigger>
          <TabsTrigger value="short">Short</TabsTrigger>
        </TabsList>
        <TabsContent value="long">Labels never wrap; the list scrolls instead.</TabsContent>
        <TabsContent value="short">Short panel.</TabsContent>
      </Tabs>
      <Example {...args} dir="rtl" variant="enclosed" label="Right to left" />
      <Tabs {...args} defaultValue="missing">
        <TabsList aria-label="No selection">
          <TabsTrigger value="a">Nothing selected</TabsTrigger>
          <TabsTrigger value="b">Yet</TabsTrigger>
        </TabsList>
        <TabsContent value="a">A</TabsContent>
        <TabsContent value="b">B</TabsContent>
      </Tabs>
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
            <Stack style={{ gap: 'var(--nt-space-6)' }}>
              {VARIANTS.map((variant) => (
                <Example key={variant} {...args} variant={variant} label={`${variant} ${theme} ${mode}`} />
              ))}
            </Stack>
          </section>
        )),
      )}
    </div>
  ),
};
