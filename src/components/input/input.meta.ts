import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'Input',
  slug: 'input',
  category: 'forms',
  status: 'stable',
  since: '0.5.0',
  description:
    'Single-line text input with three sizes, an invalid state and start / end slots for icons, prefixes, units or buttons.',
  whenToUse: [
    'Short free-form text: names, emails, URLs, search terms, numbers with `type="number"`.',
    'Wrap it in a `Field` to get a label, help text and an error message wired for assistive technology.',
  ],
  whenNotToUse: [
    'Multi-line text: use a `<textarea>` (Textarea is planned).',
    'Choosing from a known list: use Select, RadioGroup or Checkbox.',
  ],
  parts: [
    {
      name: 'Input',
      element: 'input',
      description:
        'A native `<input>` inside a wrapper that draws the border and focus ring. `ref`, `id`, `type` and every native prop reach the `<input>`; `className` and `style` go to the wrapper.',
      props: [
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Height, padding and font size.' },
        { name: 'htmlSize', type: 'number', description: 'Native `size` attribute (visible width in characters).' },
        {
          name: 'invalid',
          type: 'boolean',
          default: 'false',
          description: 'Sets `aria-invalid` and the danger border. Inherited from `Field`.',
        },
        {
          name: 'startSlot',
          type: 'ReactNode',
          description: 'Content before the text inside the border (icon, prefix, button).',
        },
        {
          name: 'endSlot',
          type: 'ReactNode',
          description: 'Content after the text inside the border (icon, unit, clear or reveal button).',
        },
        { name: 'className', type: 'string', description: 'Class of the wrapper (`nt-input`).' },
        { name: 'style', type: 'CSSProperties', description: 'Style of the wrapper, e.g. `--nt-input-*` tokens.' },
      ],
      dataAttributes: [
        { name: 'data-size', values: 'sm | md | lg', description: 'Current size (on the wrapper).' },
        { name: 'data-invalid', values: 'present when invalid', description: 'Invalid state (on the wrapper).' },
        { name: 'data-disabled', values: 'present when disabled', description: 'Disabled state (on the wrapper).' },
        { name: 'data-readonly', values: 'present when read-only', description: 'Read-only state (on the wrapper).' },
      ],
    },
  ],
  examples: [
    {
      title: 'In a field',
      code: `<Field required>
  <FieldLabel>Email</FieldLabel>
  <Input type="email" name="email" autoComplete="email" />
  <FieldDescription>We only use it to sign you in.</FieldDescription>
</Field>`,
    },
    {
      title: 'Slots',
      code: `import { MagnifyingGlassIcon } from '@getnothing/icons';

<Input aria-label="Search" type="search" startSlot={<MagnifyingGlassIcon />} />
<Input aria-label="Price" inputMode="decimal" startSlot="$" endSlot="USD" />`,
    },
    {
      title: 'Invalid',
      code: `<Field invalid>
  <FieldLabel>Username</FieldLabel>
  <Input defaultValue="ada lovelace" />
  <FieldError>Use letters, numbers and dashes only.</FieldError>
</Field>`,
    },
  ],
  accessibility: {
    keyboard: [{ keys: 'Tab', description: 'Moves focus to the input (skipped when disabled).' }],
    notes: [
      'A native `<input>`: every browser behaviour (autofill, IME, spellcheck, form submission, validation) is kept.',
      'Needs an accessible name: a `FieldLabel`, a `Label` with `htmlFor`, or `aria-label`.',
      'Inside a `Field`, `aria-describedby` points at the rendered description and error, and `aria-invalid` follows the field.',
      'One focus ring around the whole field, slots included (`:focus-within`); invalid fields use the danger colour, and a thicker border in forced-colors mode.',
      'Slot content is not hidden: mark decorative icons `aria-hidden` and keep meaningful prefixes or units in the label too.',
      'Pressing a non-interactive slot focuses the input; buttons in slots stay independently focusable.',
    ],
  },
  tokens: [
    { name: '--nt-input-height', description: 'Minimum height.' },
    { name: '--nt-input-padding-x', description: 'Horizontal padding.' },
    { name: '--nt-input-gap', description: 'Space between slots and text.' },
    { name: '--nt-input-radius', description: 'Corner radius.' },
    { name: '--nt-input-font-size', description: 'Text size.' },
    { name: '--nt-input-border-width', description: 'Border width.' },
    { name: '--nt-input-bg', description: 'Background.' },
    { name: '--nt-input-fg', description: 'Text colour.' },
    { name: '--nt-input-border-color', description: 'Border colour (3:1 control border by default).' },
    { name: '--nt-input-border-color-hover', description: 'Border colour on hover.' },
    { name: '--nt-input-placeholder-color', description: 'Placeholder colour.' },
    { name: '--nt-input-slot-color', description: 'Colour of slot content.' },
    { name: '--nt-input-icon-size', description: 'Size of SVG icons placed directly in a slot.' },
    { name: '--nt-input-shadow', description: 'Elevation of the wrapper.' },
  ],
  dependencies: { primitives: [], components: ['field'], npm: [] },
};
