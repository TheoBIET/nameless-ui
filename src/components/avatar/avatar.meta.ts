import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'Avatar',
  slug: 'avatar',
  category: 'data-display',
  status: 'stable',
  since: '0.14.0',
  description:
    'A person or entity picture with an initials or icon fallback, six sizes, two shapes and a presence dot. AvatarGroup overlaps avatars and counts the rest.',
  whenToUse: ['People or entities (teams, companies) in lists, comments, menus; AvatarGroup for who is on something.'],
  whenNotToUse: ['A content image or a logo: use an `<img>`. A status alone: a Badge with a dot.'],
  parts: [
    {
      name: 'Avatar',
      element: 'span',
      description:
        'Extends `<span>` props (not `children`). Shows the image once loaded, the fallback until then or on error.',
      props: [
        { name: 'src', type: 'string', description: 'Picture URL. Without one, the fallback shows.' },
        { name: 'srcSet', type: 'string', description: 'Responsive sources.' },
        { name: 'sizes', type: 'string', description: 'Sizes for `srcSet`.' },
        {
          name: 'crossOrigin',
          type: "'' | 'anonymous' | 'use-credentials'",
          description: 'CORS mode.',
        },
        { name: 'referrerPolicy', type: 'HTMLAttributeReferrerPolicy', description: 'Referrer policy.' },
        {
          name: 'alt',
          type: 'string',
          default: "''",
          description:
            'Name of the image and the fallback, source of the initials. Empty when the name is written beside it.',
        },
        {
          name: 'fallback',
          type: 'ReactNode',
          description: 'Defaults to the initials of `alt`, or a person icon.',
        },
        {
          name: 'delayMs',
          type: 'number',
          description: 'Delay before the fallback shows, so a fast image does not flash it.',
        },
        {
          name: 'size',
          type: "'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'",
          default: "'md'",
          description: '24 to 64 px. Defaults to the group’s size.',
        },
        {
          name: 'shape',
          type: "'circle' | 'square'",
          default: "'circle'",
          description: '`square` for teams and companies.',
        },
        {
          name: 'status',
          type: "'online' | 'away' | 'busy' | 'offline'",
          description: 'Presence dot: filled, half filled, barred or hollow.',
        },
        {
          name: 'statusLabel',
          type: 'string',
          description: 'Name of the dot. Defaults to "Online", "Away"…',
        },
        {
          name: 'onLoadingStatusChange',
          type: "(status: 'idle' | 'loading' | 'loaded' | 'error') => void",
          description: '`loaded` or `error`, after `loading` unless cached.',
        },
      ],
      dataAttributes: [
        {
          name: 'data-state',
          values: 'idle | loading | loaded | error',
          description: 'Image status (`idle` on the server).',
        },
        { name: 'data-size', values: 'xs | sm | md | lg | xl | 2xl', description: 'Current size.' },
        { name: 'data-shape', values: 'circle | square', description: 'Current shape.' },
      ],
    },
    {
      name: 'AvatarGroup',
      element: 'div',
      description: 'Overlapping avatars, then a "+N" count. A `role="group"`: name it with `aria-label`.',
      props: [
        { name: 'max', type: 'number', description: 'Avatars shown before the "+N" count.' },
        {
          name: 'total',
          type: 'number',
          description: 'Count in all, when only some are rendered.',
        },
        {
          name: 'size',
          type: "'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'",
          default: "'md'",
          description: 'Size of the avatars, unless one sets its own.',
        },
        {
          name: 'shape',
          type: "'circle' | 'square'",
          description: 'Shape of the avatars, unless one sets its own.',
        },
        {
          name: 'countLabel',
          type: '(count: number) => string',
          default: '"N more"',
          description: 'Name of the count (shown "99+" past 99).',
        },
      ],
      dataAttributes: [{ name: 'data-size', values: 'xs | sm | md | lg | xl | 2xl', description: 'Group size.' }],
    },
  ],
  examples: [
    {
      title: 'Image with initials fallback',
      code: `<Avatar src="/people/ada.jpg" alt="Ada Lovelace" />
<Avatar alt="Grace Hopper" size="lg" status="online" />
<Avatar alt="Acme Inc." shape="square" />`,
    },
    {
      title: 'Next to a written name',
      description: 'The name is already on screen: leave `alt` empty so it is not read twice.',
      code: `<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
  <Avatar src="/people/ada.jpg" alt="" size="sm" />
  <span>Ada Lovelace</span>
</div>`,
    },
    {
      title: 'Group with an overflow count',
      code: `<AvatarGroup aria-label="Project members" max={3} total={12} size="sm">
  <Avatar src="/people/ada.jpg" alt="Ada Lovelace" />
  <Avatar src="/people/grace.jpg" alt="Grace Hopper" />
  <Avatar alt="Alan Turing" />
  <Avatar alt="Katherine Johnson" />
</AvatarGroup>`,
    },
  ],
  accessibility: {
    keyboard: [],
    notes: [
      'Not focusable; inside a link or button its name joins the control’s name. A broken image is never shown.',
      'The fallback is a `role="img"` named after `alt`, so initials are not spelled out. Empty `alt`: decorative, hidden.',
      'The status dot is a `role="img"` labelled "Online"…, one shape per status (also in forced colors).',
      'The "+N" count is a `role="img"` named "N more" (`countLabel` to translate).',
      'SSR renders the fallback; the first client render matches. A cached image shows before the first paint.',
    ],
  },
  tokens: [
    { name: '--nt-avatar-size', description: 'Width and height (set by size).' },
    { name: '--nt-avatar-font-size', description: 'Initials size (set by size).' },
    { name: '--nt-avatar-font-weight', description: 'Initials weight.' },
    { name: '--nt-avatar-radius', description: 'Corner radius (full circle, or the radius scale for square).' },
    { name: '--nt-avatar-bg', description: 'Fallback background.' },
    { name: '--nt-avatar-fg', description: 'Initials and icon colour.' },
    { name: '--nt-avatar-border-color', description: 'Hairline inside the edge.' },
    { name: '--nt-avatar-ring-color', description: 'Ring around the status dot and grouped avatars: the page colour.' },
    { name: '--nt-avatar-ring-width', description: 'Width of that ring.' },
    { name: '--nt-avatar-status-size', description: 'Diameter of the status dot (set by size).' },
    { name: '--nt-avatar-status-color', description: 'Status dot colour (set by status).' },
    { name: '--nt-avatar-icon-size', description: 'Size of the default person icon.' },
    { name: '--nt-avatar-group-overlap', description: 'How far each grouped avatar overlaps the previous one.' },
  ],
  dependencies: { primitives: ['avatar'], components: [], npm: [] },
};
