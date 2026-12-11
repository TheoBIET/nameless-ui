import { UsersIcon } from '@getnothing/icons';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties, ReactNode } from 'react';
import { expect, waitFor, within } from 'storybook/test';

import { Avatar, AvatarGroup } from './avatar.tsx';

/** Offline stand-ins for photos: a head and shoulders on a coloured ground, as SVG data URIs. */
function portrait(ground: string, figure: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" fill="${ground}"/><circle cx="48" cy="38" r="17" fill="${figure}"/><path d="M14 96c0-21 15-34 34-34s34 13 34 34z" fill="${figure}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const PHOTOS = {
  ada: portrait('#c7d2fe', '#3730a3'),
  grace: portrait('#fde68a', '#92400e'),
  alan: portrait('#bbf7d0', '#166534'),
  katherine: portrait('#fecaca', '#991b1b'),
};

/** Decodes as an image error without any network request. */
const BROKEN = 'data:image/png;base64,broken';

const PEOPLE = [
  { name: 'Ada Lovelace', src: PHOTOS.ada },
  { name: 'Grace Hopper', src: PHOTOS.grace },
  { name: 'Alan Turing', src: PHOTOS.alan },
  { name: 'Katherine Johnson', src: PHOTOS.katherine },
  { name: 'Edsger Dijkstra' },
  { name: 'Barbara Liskov' },
  { name: 'Donald Knuth' },
];

const SIZES = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;
const STATUSES = ['online', 'away', 'busy', 'offline'] as const;

const meta = {
  title: 'Components/Avatar',
  component: Avatar,
  args: { src: PHOTOS.ada, alt: 'Ada Lovelace' },
  argTypes: {
    size: { control: 'inline-radio', options: SIZES },
    shape: { control: 'inline-radio', options: ['circle', 'square'] },
    status: { control: 'inline-radio', options: [undefined, ...STATUSES] },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

function Row({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--nt-space-4)', ...style }}>
      {children}
    </div>
  );
}

function Stack({ children }: { children: ReactNode }) {
  return <div style={{ display: 'grid', gap: 'var(--nt-space-6)' }}>{children}</div>;
}

function Caption({ children }: { children: ReactNode }) {
  return <p style={{ margin: 0, fontSize: 'var(--nt-text-sm)', color: 'var(--nt-text-muted)' }}>{children}</p>;
}

function Showcase() {
  return (
    <Stack>
      <Row>
        {SIZES.map((size) => (
          <Avatar key={size} size={size} src={PHOTOS.grace} alt="Grace Hopper" status="online" />
        ))}
      </Row>
      <Row>
        {SIZES.map((size) => (
          <Avatar key={size} size={size} alt="Alan Turing" status={STATUSES[SIZES.indexOf(size) % 4]} />
        ))}
      </Row>
      <Row>
        {SIZES.map((size) => (
          <Avatar key={size} size={size} shape="square" alt="Acme Inc." />
        ))}
      </Row>
      <AvatarGroup aria-label="Project members" max={4} total={12}>
        {PEOPLE.map((person) => (
          <Avatar key={person.name} src={person.src} alt={person.name} />
        ))}
      </AvatarGroup>
    </Stack>
  );
}

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(canvas.getByRole('img', { name: 'Ada Lovelace' }).tagName).toBe('IMG'));
    await expect(canvasElement.querySelector('.nt-avatar')).toHaveAttribute('data-state', 'loaded');
  },
};

export const Sizes: Story = {
  render: (args) => (
    <Stack>
      <Row>
        {SIZES.map((size) => (
          <Avatar key={size} {...args} size={size} />
        ))}
      </Row>
      <Row>
        {SIZES.map((size) => (
          <Avatar key={size} size={size} alt="Grace Hopper" />
        ))}
      </Row>
    </Stack>
  ),
};

export const Shapes: Story = {
  render: () => (
    <Row>
      <Avatar alt="Ada Lovelace" src={PHOTOS.ada} />
      <Avatar alt="Acme Inc." shape="square" />
      <Avatar alt="Design team" shape="square" size="lg" fallback={<UsersIcon />} />
      <Avatar alt="Northwind" shape="square" size="2xl" src={PHOTOS.alan} />
    </Row>
  ),
};

export const Fallbacks: Story = {
  render: () => (
    <Stack>
      <Row>
        <Avatar alt="Grace Hopper" />
        <Avatar alt="Plato" />
        <Avatar />
        <Avatar alt="Design team" fallback={<UsersIcon />} />
        <Avatar src={BROKEN} alt="Katherine Johnson" />
      </Row>
      <Caption>Initials from the name · one name · no name: a person icon · custom icon · broken image</Caption>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('img', { name: 'Grace Hopper' })).toHaveTextContent('GH');
    await expect(canvas.getByRole('img', { name: 'Plato' })).toHaveTextContent('P');
    await waitFor(() => expect(canvasElement.querySelectorAll('.nt-avatar')[4]).toHaveAttribute('data-state', 'error'));
    await expect(canvas.getByRole('img', { name: 'Katherine Johnson' })).toHaveTextContent('KJ');
    await expect(canvasElement.querySelector('img')).toBeNull();
  },
};

export const Status: Story = {
  render: () => (
    <Stack>
      {(['circle', 'square'] as const).map((shape) => (
        <Row key={shape}>
          {STATUSES.map((status) => (
            <Avatar key={status} shape={shape} size="lg" src={PHOTOS.grace} alt="Grace Hopper" status={status} />
          ))}
        </Row>
      ))}
      <Caption>Online: filled · Away: half filled · Busy: barred · Offline: hollow</Caption>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const label of ['Online', 'Away', 'Busy', 'Offline']) {
      await expect(canvas.getAllByRole('img', { name: label })).toHaveLength(2);
    }
  },
};

export const Group: Story = {
  render: () => (
    <Stack>
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <AvatarGroup key={size} aria-label="Project members" size={size} max={5}>
          {PEOPLE.map((person) => (
            <Avatar key={person.name} src={person.src} alt={person.name} />
          ))}
        </AvatarGroup>
      ))}
      <AvatarGroup aria-label="Reviewers" size="sm">
        <Avatar src={PHOTOS.ada} alt="Ada Lovelace" />
        <Avatar alt="Edsger Dijkstra" />
      </AvatarGroup>
      <AvatarGroup aria-label="Workspace members" max={3} total={248} shape="square">
        <Avatar src={PHOTOS.alan} alt="Alan Turing" />
        <Avatar alt="Barbara Liskov" />
        <Avatar alt="Donald Knuth" />
      </AvatarGroup>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('group', { name: 'Project members' })).toHaveLength(4);
    await expect(canvas.getAllByRole('img', { name: '2 more' })[0]).toHaveTextContent('+2');
    await expect(canvas.getByRole('img', { name: '245 more' })).toHaveTextContent('99+');
  },
};

export const States: Story = {
  render: () => (
    <Stack>
      <Row>
        <Avatar src={PHOTOS.katherine} alt="Katherine Johnson" />
        <Avatar src={BROKEN} alt="Katherine Johnson" />
        <Avatar alt="Katherine Johnson" />
        <Avatar src={BROKEN} alt="Katherine Johnson" delayMs={600} />
      </Row>
      <Caption>Loaded · failed · no picture · failed, fallback delayed 600 ms</Caption>
    </Stack>
  ),
};

export const DarkMode: Story = {
  render: () => (
    <div data-nt-mode="dark" style={{ background: 'var(--nt-background)', padding: 'var(--nt-space-6)' }}>
      <Showcase />
    </div>
  ),
};

export const Responsive: Story = {
  render: () => (
    <div style={{ maxWidth: 240, display: 'grid', gap: 'var(--nt-space-3)' }}>
      {PEOPLE.slice(0, 4).map((person) => (
        <div key={person.name} style={{ display: 'flex', alignItems: 'center', gap: 'var(--nt-space-3)', minWidth: 0 }}>
          <Avatar src={person.src} alt="" size="sm" />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{person.name}</span>
        </div>
      ))}
    </div>
  ),
};

export const Accessibility: Story = {
  render: () => (
    <Stack>
      <Row>
        <Avatar src={PHOTOS.ada} alt="Ada Lovelace" status="online" />
        <Caption>Named image, labelled status</Caption>
      </Row>
      <Row>
        <Avatar alt="Grace Hopper" />
        <Caption>Initials named after the person, not spelled out</Caption>
      </Row>
      <Row>
        <Avatar alt="" status="busy" />
        <span>Alan Turing (decorative avatar, name written beside it)</span>
      </Row>
      <a href="#profile" style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--nt-space-2)' }}>
        <Avatar alt="" size="sm" src={PHOTOS.katherine} />
        Katherine Johnson’s profile
      </a>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('img', { name: 'Grace Hopper' })).toHaveTextContent('GH');
    await expect(canvas.getByRole('img', { name: 'Busy' })).toBeInTheDocument();
    await expect(canvas.getByRole('link', { name: 'Katherine Johnson’s profile' })).toBeInTheDocument();
    await waitFor(() => expect(canvas.getByRole('img', { name: 'Ada Lovelace' }).tagName).toBe('IMG'));
  },
};

export const Composition: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 'var(--nt-space-4)',
        maxWidth: 420,
        padding: 'var(--nt-space-4)',
        border: 'var(--nt-border-width) solid var(--nt-border)',
        borderRadius: 'var(--nt-radius-surface)',
        background: 'var(--nt-surface)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--nt-space-3)' }}>
        <Avatar src={PHOTOS.grace} alt="" size="lg" status="online" />
        <div>
          <div style={{ fontWeight: 'var(--nt-weight-semibold)' }}>Grace Hopper</div>
          <div style={{ fontSize: 'var(--nt-text-sm)', color: 'var(--nt-text-muted)' }}>Rear admiral</div>
        </div>
      </div>
      <AvatarGroup aria-label="Shared with" size="sm" max={2} total={6}>
        <Avatar src={PHOTOS.ada} alt="Ada Lovelace" />
        <Avatar alt="Alan Turing" />
      </AvatarGroup>
    </div>
  ),
};

export const Customization: Story = {
  render: () => (
    <Row>
      <Avatar
        alt="Ada Lovelace"
        style={
          { '--nt-avatar-bg': 'var(--nt-primary-soft)', '--nt-avatar-fg': 'var(--nt-primary-text)' } as CSSProperties
        }
      />
      <Avatar
        alt="Grace Hopper"
        status="online"
        style={{ '--nt-avatar-size': '5rem', '--nt-avatar-status-size': '1.25rem' } as CSSProperties}
      />
      <Avatar alt="Acme Inc." shape="square" style={{ '--nt-avatar-radius': '0' } as CSSProperties} />
      <div style={{ background: 'var(--nt-surface-muted)', padding: 'var(--nt-space-3)' }}>
        <AvatarGroup
          aria-label="On a muted surface"
          max={3}
          total={9}
          style={{ '--nt-avatar-ring-color': 'var(--nt-surface-muted)' } as CSSProperties}
        >
          <Avatar src={PHOTOS.ada} alt="Ada Lovelace" />
          <Avatar src={PHOTOS.alan} alt="Alan Turing" />
          <Avatar alt="Barbara Liskov" />
        </AvatarGroup>
      </div>
    </Row>
  ),
};

export const EdgeCases: Story = {
  render: () => (
    <Stack>
      <Row>
        <Avatar alt="Maria Salomea Skłodowska-Curie" />
        <Avatar alt="Élodie Durand" />
        <Avatar alt="李 小龍" />
        <Avatar alt="محمد الخوارزمي" />
        <Avatar alt="🦊 Fox" />
        <Avatar alt="W" size="xs" />
      </Row>
      <AvatarGroup aria-label="One person" max={3}>
        <Avatar alt="Solo" />
      </AvatarGroup>
      <AvatarGroup aria-label="Everyone" size="xs" max={1} total={10_000}>
        <Avatar alt="First" />
      </AvatarGroup>
      <div dir="rtl" style={{ display: 'flex', gap: 'var(--nt-space-4)', alignItems: 'center' }}>
        <Avatar alt="حسن" status="online" />
        <AvatarGroup aria-label="أعضاء" max={2} total={5} countLabel={(count) => `${count} آخرين`}>
          <Avatar src={PHOTOS.ada} alt="Ada" />
          <Avatar alt="حسن علي" />
        </AvatarGroup>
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
            <Caption>
              {theme} · {mode}
            </Caption>
            <div style={{ marginTop: 'var(--nt-space-3)' }}>
              <Showcase />
            </div>
          </section>
        )),
      )}
    </div>
  ),
};
