import { CreditCardIcon, TruckIcon, UserIcon } from '@getnothing/icons';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Badge } from '../badge/badge.tsx';
import { Button } from '../button/button.tsx';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, type AccordionProps } from './accordion.tsx';

const meta = {
  title: 'Components/Accordion',
  component: Accordion,
  args: { onValueChange: fn() },
  argTypes: {
    type: { control: 'inline-radio', options: ['single', 'multiple'] },
    variant: { control: 'inline-radio', options: ['divided', 'enclosed'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    headingLevel: { control: 'inline-radio', options: [1, 2, 3, 4, 5, 6] },
  },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

const QUESTIONS = [
  {
    value: 'shipping',
    title: 'When will my order ship?',
    body: 'Orders placed before 2 pm leave the same day. You get a tracking link by email as soon as the parcel is scanned.',
  },
  {
    value: 'returns',
    title: 'Can I return an item?',
    body: 'Within 30 days, in its original packaging. Print the label from your account; the refund takes three to five days.',
  },
  {
    value: 'invoice',
    title: 'Where do I find my invoice?',
    body: 'Every invoice is under Account, then Billing. Add a VAT number there to have it on the next ones.',
  },
] as const;

function Example(props: AccordionProps) {
  return (
    <Accordion {...props}>
      {QUESTIONS.map((question) => (
        <AccordionItem key={question.value} value={question.value}>
          <AccordionTrigger>{question.title}</AccordionTrigger>
          <AccordionContent>{question.body}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

function Stack({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ display: 'grid', gap: 'var(--nt-space-8)', ...style }}>{children}</div>;
}

const VARIANTS = ['divided', 'enclosed'] as const;

/** The content element a trigger controls, hidden or not. */
function contentOf(trigger: HTMLElement): HTMLElement {
  const content = document.getElementById(trigger.getAttribute('aria-controls') ?? '');
  if (!content) throw new Error('The trigger controls no element');
  return content;
}

export const Default: Story = {
  render: (args) => <Example {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'When will my order ship?' });
    await userEvent.click(trigger);
    await expect(args.onValueChange).toHaveBeenCalledWith('shipping');
    const region = canvas.getByRole('region', { name: 'When will my order ship?' });
    await waitFor(() => expect(region.getAnimations()).toHaveLength(0));
    await expect(region.getBoundingClientRect().height).toBeGreaterThan(20);

    await userEvent.click(canvas.getByRole('button', { name: 'Can I return an item?' }));
    // The other item closes: hidden once its animation ends, taking no room but still findable.
    await waitFor(() => expect(region).toHaveAttribute('hidden'));
    await expect(region.getBoundingClientRect().height).toBe(0);
  },
};

export const Variants: Story = {
  render: () => (
    <Stack>
      {VARIANTS.map((variant) => (
        <Example key={variant} type="multiple" defaultValue={['shipping']} variant={variant} />
      ))}
    </Stack>
  ),
};

export const Sizes: Story = {
  render: () => (
    <Stack>
      <Example type="multiple" defaultValue={['shipping']} size="sm" variant="enclosed" />
      <Example type="multiple" defaultValue={['shipping']} size="md" variant="enclosed" />
    </Stack>
  ),
};

export const Multiple: Story = {
  args: { type: 'multiple', defaultValue: ['shipping', 'returns'] },
  render: (args) => <Example {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Where do I find my invoice?' }));
    await expect(canvas.getAllByRole('button', { expanded: true })).toHaveLength(3);
  },
};

/** `collapsible={false}`: one item always stays open. */
export const AlwaysOneOpen: Story = {
  args: { type: 'single', defaultValue: 'shipping', collapsible: false },
  render: (args) => <Example {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByRole('button', { name: 'When will my order ship?' });
    await userEvent.click(first);
    await expect(first).toHaveAttribute('aria-expanded', 'true');
  },
};

export const States: Story = {
  render: () => (
    <Accordion defaultValue="open" variant="enclosed">
      <AccordionItem value="open">
        <AccordionTrigger>Open</AccordionTrigger>
        <AccordionContent>The content of the open item.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="closed">
        <AccordionTrigger>Closed</AccordionTrigger>
        <AccordionContent>The content of the closed item.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="disabled" disabled>
        <AccordionTrigger>Disabled</AccordionTrigger>
        <AccordionContent>Out of reach.</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};

export const Disabled: Story = {
  render: (args) => <Example {...args} disabled />,
  play: async ({ canvasElement }) => {
    for (const trigger of within(canvasElement).getAllByRole('button')) await expect(trigger).toBeDisabled();
  },
};

export const DarkMode: Story = {
  render: () => (
    <div
      data-nt-mode="dark"
      style={{ background: 'var(--nt-background)', color: 'var(--nt-text)', padding: 'var(--nt-space-6)' }}
    >
      <Stack>
        {VARIANTS.map((variant) => (
          <Example key={variant} type="multiple" defaultValue={['shipping']} variant={variant} />
        ))}
      </Stack>
    </div>
  ),
};

export const Responsive: Story = {
  render: () => (
    <div style={{ maxWidth: 'min(320px, 100%)' }}>
      <Example defaultValue="returns" variant="enclosed" />
    </div>
  ),
};

export const Accessibility: Story = {
  render: (args) => <Example {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [first, second, third] = canvas.getAllByRole('button') as [HTMLElement, HTMLElement, HTMLElement];
    await expect(canvas.getAllByRole('heading', { level: 3 })).toHaveLength(3);
    await userEvent.tab();
    await expect(first).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(second).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(canvas.getByRole('region', { name: 'Can I return an item?' })).toBeVisible());
    await userEvent.keyboard('{End}');
    await expect(third).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(first).toHaveFocus();
  },
};

/** Closed items stay in the page: the browser's find-in-page and links to a fragment open them. */
export const FindInPage: Story = {
  render: (args) => (
    <Accordion {...args}>
      <AccordionItem value="other">
        <AccordionTrigger>Payment</AccordionTrigger>
        <AccordionContent>Cards and bank transfers.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="warranty">
        <AccordionTrigger>Warranty</AccordionTrigger>
        <AccordionContent>
          <p id="accordion-story-warranty" style={{ margin: 0 }}>
            Two years, parts and labour. Search the page for “labour” while this item is closed.
          </p>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
  play: async ({ canvasElement }) => {
    if (!('onbeforematch' in canvasElement)) return;
    const trigger = within(canvasElement).getByRole('button', { name: 'Warranty' });
    const content = contentOf(trigger);
    await expect(content).toHaveAttribute('hidden', 'until-found');
    await expect(content.getBoundingClientRect().height).toBe(0);
    // A fragment navigation goes through the same reveal steps as find-in-page.
    const { href } = window.location;
    window.location.hash = 'accordion-story-warranty';
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'true'));
    await expect(content).not.toHaveAttribute('hidden');
    await expect(content.getAnimations()).toHaveLength(0);
    await expect(content.getBoundingClientRect().height).toBeGreaterThan(20);
    window.history.replaceState(null, '', href);
  },
};

/** Durations come from the motion tokens, all `0s` under `prefers-reduced-motion`. */
export const ReducedMotion: Story = {
  render: (args) => (
    <div data-nt-scope style={{ '--nt-motion-reduce': '0' } as CSSProperties}>
      <Example {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'When will my order ship?' });
    const content = contentOf(trigger);
    await userEvent.click(trigger);
    await expect(content.getAnimations()).toHaveLength(0);
    await expect(content.getBoundingClientRect().height).toBeGreaterThan(20);
    await userEvent.click(trigger);
    await expect(content).toHaveAttribute('hidden');
  },
};

export const Composition: Story = {
  render: function Render() {
    const [step, setStep] = useState('address');
    return (
      <Accordion value={step} onValueChange={setStep} variant="enclosed">
        <AccordionItem value="address">
          <AccordionTrigger>
            <UserIcon aria-hidden="true" />
            Address
          </AccordionTrigger>
          <AccordionContent>
            <p style={{ marginTop: 0 }}>Controlled: the open step lives in the parent.</p>
            <Button size="sm" onClick={() => setStep('delivery')}>
              Continue to delivery
            </Button>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="delivery">
          <AccordionTrigger>
            <TruckIcon aria-hidden="true" />
            Delivery <Badge size="sm">2 options</Badge>
          </AccordionTrigger>
          <AccordionContent>Standard or express.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="payment">
          <AccordionTrigger>
            <CreditCardIcon aria-hidden="true" />
            Payment
          </AccordionTrigger>
          <AccordionContent>Card or bank transfer.</AccordionContent>
        </AccordionItem>
      </Accordion>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Continue to delivery' }));
    await expect(canvas.getByRole('button', { name: /^Delivery/ })).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(canvas.getByRole('button', { name: 'Address' }));
    await expect(canvas.getByRole('button', { name: /^Delivery/ })).toHaveAttribute('aria-expanded', 'false');
  },
};

export const Customization: Story = {
  render: () => (
    <Example
      defaultValue="shipping"
      variant="enclosed"
      style={
        {
          '--nt-accordion-bg': 'var(--nt-surface-muted)',
          '--nt-accordion-border-color': 'transparent',
          '--nt-accordion-font-weight': 'var(--nt-weight-bold)',
          '--nt-accordion-chevron-color': 'var(--nt-primary-text)',
          '--nt-accordion-content-fg': 'var(--nt-text)',
          '--nt-accordion-padding-x': 'var(--nt-space-6)',
        } as CSSProperties
      }
    />
  ),
};

export const EdgeCases: Story = {
  render: () => (
    <Stack>
      <Accordion type="multiple" defaultValue={['long', 'nested']}>
        <AccordionItem value="long">
          <AccordionTrigger>
            A very long question that wraps on several lines in a narrow container and keeps its chevron centred, with
            anunbreakablewordthatislongerthanthelineitself
          </AccordionTrigger>
          <AccordionContent>
            <pre tabIndex={0} aria-label="Wide content" style={{ margin: 0, overflowX: 'auto' }}>
              {'a line of code much wider than the accordion '.repeat(6)}
            </pre>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="nested">
          <AccordionTrigger>Nested accordion</AccordionTrigger>
          <AccordionContent>
            <Example size="sm" variant="enclosed" headingLevel={4} />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="unmounted">
          <AccordionTrigger>Unmounted while closed</AccordionTrigger>
          <AccordionContent unmountOnClose>Not in the page until opened.</AccordionContent>
        </AccordionItem>
      </Accordion>
      <div dir="rtl">
        <Example type="multiple" defaultValue={['shipping']} variant="enclosed" />
      </div>
    </Stack>
  ),
};

const THEMES = ['neutral', 'neo-brutalist', 'editorial'] as const;
const MODES = ['light', 'dark'] as const;

/** Every theme × mode at once, so the accessibility checks cover all of them. */
export const ThemeMatrix: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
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
                <Example key={variant} type="multiple" defaultValue={['shipping']} variant={variant} />
              ))}
            </Stack>
          </section>
        )),
      )}
    </div>
  ),
};
