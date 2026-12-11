import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties, ReactNode } from 'react';
import { expect, userEvent, within } from 'storybook/test';

import { Badge } from '../badge/badge.tsx';
import { Button } from '../button/button.tsx';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardLink, CardTitle } from './card.tsx';

const meta = {
  title: 'Components/Card',
  component: Card,
  args: { variant: 'outline', size: 'md' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['outline', 'elevated', 'filled'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

const VARIANTS = ['outline', 'elevated', 'filled'] as const;
const SIZES = ['sm', 'md', 'lg'] as const;

function Grid({ children, min = 220 }: { children: ReactNode; min?: number }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(auto-fill, minmax(min(${min}px, 100%), 1fr))`,
        gap: 'var(--nt-space-4)',
        width: 'min(100vw - 2rem, 720px)',
        maxWidth: '100%',
      }}
    >
      {children}
    </div>
  );
}

function PlanCard(props: Parameters<typeof Card>[0]) {
  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle>Team plan</CardTitle>
        <CardDescription>Five seats, shared projects and priority support.</CardDescription>
      </CardHeader>
      <CardContent>
        <p style={{ margin: 0 }}>
          <strong style={{ fontSize: 'var(--nt-text-2xl)' }}>$49</strong> per month, billed yearly.
        </p>
      </CardContent>
      <CardFooter>
        <Button>Upgrade</Button>
        <Button variant="ghost" tone="neutral">
          Compare plans
        </Button>
      </CardFooter>
    </Card>
  );
}

function ProjectCard({
  name,
  summary,
  status = 'On track',
  ...props
}: Parameters<typeof Card>[0] & { name: string; summary: string; status?: string }) {
  return (
    <Card variant="elevated" asChild {...props}>
      <article>
        <CardHeader>
          <CardTitle>
            <CardLink href={`#${name.toLowerCase()}`}>{name}</CardLink>
          </CardTitle>
          <CardDescription>{summary}</CardDescription>
        </CardHeader>
        <CardFooter>
          <Badge tone="success" dot>
            {status}
          </Badge>
          <Button size="sm" variant="ghost" tone="neutral" style={{ marginInlineStart: 'auto' }}>
            Archive
          </Button>
        </CardFooter>
      </article>
    </Card>
  );
}

export const Default: Story = {
  render: (args) => <PlanCard {...args} style={{ maxWidth: 420 }} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const title = canvas.getByRole('heading', { level: 3, name: 'Team plan' });
    const card = title.closest('.nt-card');
    await expect(card).not.toHaveAttribute('role');
    await expect(card).not.toHaveAttribute('tabindex');
    await expect(canvas.getAllByRole('button')).toHaveLength(2);
  },
};

export const Variants: Story = {
  render: () => (
    <Grid>
      {VARIANTS.map((variant) => (
        <Card key={variant} variant={variant}>
          <CardHeader>
            <CardTitle>{variant}</CardTitle>
            <CardDescription>Same content, another weight.</CardDescription>
          </CardHeader>
          <CardContent>Cards group the content about one subject.</CardContent>
        </Card>
      ))}
    </Grid>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <Grid>
      {SIZES.map((size) => (
        <Card key={size} {...args} size={size}>
          <CardHeader>
            <CardTitle>Size {size}</CardTitle>
            <CardDescription>Padding, gap and title size.</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button size={size === 'lg' ? 'md' : 'sm'}>Action</Button>
          </CardFooter>
        </Card>
      ))}
    </Grid>
  ),
};

/** One link covers the card; the Archive button stays its own target and tab stop. */
export const Interactive: Story = {
  render: () => (
    <Grid>
      <ProjectCard name="Atlas" summary="Design system migration, 12 open tasks." />
      <ProjectCard name="Beacon" summary="Status page rewrite." status="Shipped" />
    </Grid>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole('link', { name: 'Atlas' });
    const card = link.closest<HTMLElement>('.nt-card');
    if (!card) throw new Error('no card');
    const description = within(card).getByText('Design system migration, 12 open tasks.');
    const archive = within(card).getByRole('button', { name: 'Archive' });

    // The stretched hit area: a point on the description, or on the card's padding, hits the link.
    const text = description.getBoundingClientRect();
    await expect(document.elementFromPoint(text.left + 4, text.top + text.height / 2)).toBe(link);
    const box = card.getBoundingClientRect();
    await expect(document.elementFromPoint(box.left + 6, box.bottom - 6)).toBe(link);

    // The other action sits above it.
    const button = archive.getBoundingClientRect();
    const hit = document.elementFromPoint(button.left + button.width / 2, button.top + button.height / 2);
    await expect(archive.contains(hit)).toBe(true);

    // Nothing interactive nested in the link.
    await expect(link.querySelector('a, button')).toBeNull();
    await expect(archive.closest('a')).toBeNull();

    // Keyboard: the link, then the button; the ring is drawn around the card, not the link.
    await userEvent.click(canvasElement.ownerDocument.body);
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(getComputedStyle(card).outlineStyle).toBe('solid');
    await expect(getComputedStyle(link).outlineStyle).toBe('none');
    await userEvent.tab();
    await expect(archive).toHaveFocus();
    await expect(getComputedStyle(card).outlineStyle).toBe('none');
  },
};

export const DarkMode: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div data-nt-mode="dark" style={{ background: 'var(--nt-background)', padding: 'var(--nt-space-6)' }}>
      <Grid>
        {VARIANTS.map((variant) => (
          <PlanCard key={variant} variant={variant} />
        ))}
        <ProjectCard name="Atlas" summary="Design system migration, 12 open tasks." />
      </Grid>
    </div>
  ),
};

export const Responsive: Story = {
  render: () => (
    <Grid min={180}>
      <ProjectCard name="Atlas" summary="Design system migration, 12 open tasks." />
      <ProjectCard name="Beacon" summary="Status page rewrite." />
      <ProjectCard name="Compass" summary="Onboarding flow with a longer summary that wraps over several lines." />
      <ProjectCard name="Delta" summary="Billing exports." />
    </Grid>
  ),
};

export const Accessibility: Story = {
  render: () => (
    <Card asChild style={{ maxWidth: 420 }}>
      <section aria-labelledby="billing-title">
        <CardHeader>
          <CardTitle asChild>
            <h2 id="billing-title">
              <CardLink href="#billing">Billing</CardLink>
            </h2>
          </CardTitle>
          <CardDescription>Invoices and payment methods.</CardDescription>
        </CardHeader>
      </section>
    </Card>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('region', { name: 'Billing' })).toHaveClass('nt-card');
    await expect(canvas.getByRole('heading', { level: 2, name: 'Billing' })).toHaveClass('nt-card-title');
    await expect(canvas.getByRole('link')).toHaveAccessibleName('Billing');
  },
};

export const Composition: Story = {
  render: () => (
    <ul
      style={{
        listStyle: 'none',
        margin: 0,
        padding: 0,
        display: 'grid',
        gap: 'var(--nt-space-3)',
        width: 'min(420px, 100%)',
      }}
    >
      {['Atlas', 'Beacon'].map((name) => (
        <Card key={name} asChild size="sm">
          <li>
            <CardHeader>
              <CardTitle style={{ display: 'flex', alignItems: 'center', gap: 'var(--nt-space-2)' }}>
                <CardLink href={`#${name}`}>{name}</CardLink>
                <Badge size="sm" tone="info">
                  Beta
                </Badge>
              </CardTitle>
              <CardDescription>Card as a list item, a badge in the title.</CardDescription>
            </CardHeader>
          </li>
        </Card>
      ))}
      <Card asChild>
        <li>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>A static card holding a description list.</CardDescription>
          </CardHeader>
          <CardContent asChild>
            <dl
              style={{
                margin: 0,
                display: 'grid',
                gridTemplateColumns: 'auto 1fr',
                gap: 'var(--nt-space-1) var(--nt-space-4)',
              }}
            >
              <dt>Email</dt>
              <dd style={{ margin: 0 }}>Weekly digest</dd>
              <dt>Push</dt>
              <dd style={{ margin: 0 }}>Mentions only</dd>
            </dl>
          </CardContent>
          <CardFooter>
            <Button size="sm" variant="outline" tone="neutral">
              Edit
            </Button>
          </CardFooter>
        </li>
      </Card>
    </ul>
  ),
};

export const Customization: Story = {
  render: () => (
    <Grid>
      <Card
        style={
          {
            '--nt-card-radius': '1.25rem',
            '--nt-card-padding': 'var(--nt-space-5)',
            '--nt-card-bg': 'var(--nt-primary-soft)',
            '--nt-card-border-color': 'var(--nt-primary-border)',
          } as CSSProperties
        }
      >
        <CardHeader>
          <CardTitle>Tokens</CardTitle>
          <CardDescription>Radius, padding, fill and border through component tokens.</CardDescription>
        </CardHeader>
      </Card>
      <Card style={{ '--nt-card-padding': '0px', overflow: 'hidden' } as CSSProperties}>
        <div
          aria-hidden="true"
          style={{ height: 96, background: 'linear-gradient(135deg, var(--nt-primary-soft), var(--nt-surface-muted))' }}
        />
        <div style={{ padding: '0 var(--nt-space-6) var(--nt-space-6)', display: 'grid', gap: 'var(--nt-space-4)' }}>
          <CardHeader>
            <CardTitle>Full-bleed media</CardTitle>
            <CardDescription>Padding moved from the card to the text.</CardDescription>
          </CardHeader>
        </div>
      </Card>
    </Grid>
  ),
};

export const EdgeCases: Story = {
  render: () => (
    <Grid>
      <Card>
        <CardHeader>
          <CardTitle>Taller card</CardTitle>
          <CardDescription>
            In a grid row the cards stretch to one height and the footer is pushed to the bottom, so the actions line
            up.
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Button size="sm">Open</Button>
        </CardFooter>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Short card</CardTitle>
        </CardHeader>
        <CardFooter>
          <Button size="sm">Open</Button>
        </CardFooter>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Averyveryverylongprojectnamewithoutanyspacesthatmustwrap</CardTitle>
          <CardDescription>The title breaks anywhere rather than overflow.</CardDescription>
        </CardHeader>
      </Card>
      <Card>
        <CardTitle>Title only</CardTitle>
      </Card>
    </Grid>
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
            style={{
              padding: 'var(--nt-space-6)',
              background: 'var(--nt-background)',
              color: 'var(--nt-text)',
              display: 'grid',
              gap: 'var(--nt-space-4)',
            }}
          >
            <p style={{ margin: 0, fontSize: 'var(--nt-text-sm)', color: 'var(--nt-text-muted)' }}>
              {theme} · {mode}
            </p>
            {VARIANTS.map((variant) => (
              <Card key={variant} variant={variant} size="sm">
                <CardHeader>
                  <CardTitle>
                    <CardLink href={`#${theme}-${mode}-${variant}`}>
                      {variant} card ({theme} {mode})
                    </CardLink>
                  </CardTitle>
                  <CardDescription>Muted description text on the card surface.</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </section>
        )),
      )}
    </div>
  ),
};
