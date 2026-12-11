import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'Textarea',
  slug: 'textarea',
  category: 'forms',
  status: 'stable',
  since: '0.14.0',
  description:
    'Multi-line text input with three sizes, an invalid state, optional auto-resize between a minimum and a maximum number of lines, and a character count.',
  whenToUse: [
    'Free-form text longer than one line: messages, comments, descriptions, addresses, notes.',
    'Wrap it in a `Field` to get a label, help text and an error message wired for assistive technology.',
  ],
  whenNotToUse: [
    'A single line (a name, an email, a search): use `Input`.',
    'Formatted text (bold, links, lists): use a rich-text editor.',
  ],
  parts: [
    {
      name: 'Textarea',
      element: 'textarea',
      description:
        'A native `<textarea>` in a wrapper that also holds the optional character count. `ref`, `id`, `rows`, `maxLength` and every native prop reach the `<textarea>`; `className` and `style` go to the wrapper.',
      props: [
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Padding and font size.' },
        {
          name: 'invalid',
          type: 'boolean',
          default: 'false',
          description: 'Sets `aria-invalid` and the danger border. Inherited from `Field`.',
        },
        {
          name: 'rows',
          type: 'number',
          default: '3',
          description: 'Visible lines of text. With `autoResize`, the height it never shrinks below.',
        },
        {
          name: 'autoResize',
          type: 'boolean',
          default: 'false',
          description:
            'Grows and shrinks with the content, with CSS `field-sizing: content`; measured in script where the browser lacks it. Turns off the manual resize handle.',
        },
        {
          name: 'maxRows',
          type: 'number',
          description: 'With `autoResize`, the number of lines it stops growing at; past it the text scrolls.',
        },
        {
          name: 'showCount',
          type: 'boolean',
          default: 'false',
          description:
            'Shows the number of characters under the textarea, as `count/maxLength` when `maxLength` is set.',
        },
        {
          name: 'formatCount',
          type: '(count: number, maxLength: number | undefined) => string',
          default: '“12 characters left” / “12 characters”',
          description: 'The count as read by assistive technology, e.g. to translate it.',
        },
        { name: 'className', type: 'string', description: 'Class of the wrapper (`nt-textarea`).' },
        { name: 'style', type: 'CSSProperties', description: 'Style of the wrapper, e.g. `--nt-textarea-*` tokens.' },
      ],
      dataAttributes: [
        { name: 'data-size', values: 'sm | md | lg', description: 'Current size (on the wrapper).' },
        { name: 'data-invalid', values: 'present when invalid', description: 'Invalid state (on the wrapper).' },
        { name: 'data-disabled', values: 'present when disabled', description: 'Disabled state (on the wrapper).' },
        { name: 'data-readonly', values: 'present when read-only', description: 'Read-only state (on the wrapper).' },
        {
          name: 'data-auto-resize',
          values: 'present with autoResize',
          description: 'Auto-resize is on (on the wrapper).',
        },
        {
          name: 'data-state',
          values: 'within | reached | exceeded',
          description: 'On the count (`.nt-textarea-count`), when `maxLength` is set: below, at or over the limit.',
        },
      ],
    },
  ],
  examples: [
    {
      title: 'In a field',
      code: `<Field>
  <FieldLabel>Message</FieldLabel>
  <Textarea name="message" placeholder="How can we help?" />
  <FieldDescription>We answer within two working days.</FieldDescription>
</Field>`,
    },
    {
      title: 'Auto-resize',
      description: 'Starts at two lines and grows up to eight, then scrolls.',
      code: `<Textarea aria-label="Comment" rows={2} maxRows={8} autoResize />`,
    },
    {
      title: 'Character count',
      code: `<Field>
  <FieldLabel>Bio</FieldLabel>
  <Textarea name="bio" maxLength={160} showCount />
  <FieldDescription>Shown on your public profile.</FieldDescription>
</Field>`,
    },
    {
      title: 'Invalid',
      code: `<Field invalid>
  <FieldLabel>Reason</FieldLabel>
  <Textarea defaultValue="no" />
  <FieldError>Tell us a little more, at least 20 characters.</FieldError>
</Field>`,
    },
  ],
  accessibility: {
    keyboard: [
      { keys: 'Tab', description: 'Moves focus to the textarea (skipped when disabled).' },
      { keys: 'Enter', description: 'Inserts a line break; it never submits the form.' },
    ],
    notes: [
      'A native `<textarea>`: every browser behaviour (autofill, IME, spellcheck, form submission, validation, `maxLength`) is kept.',
      'Needs an accessible name: a `FieldLabel`, a `Label` with `htmlFor`, or `aria-label`.',
      'Inside a `Field`, `aria-describedby` points at the rendered description, the error and the count, and `aria-invalid` follows the field.',
      'The visible count (`12/160`) is hidden from assistive technology; a full sentence (“148 characters left”) describes the textarea instead, and with `maxLength` it is announced politely through the shared live announcer once typing pauses for a second, never on every keystroke.',
      'The count is the length of the value in UTF-16 code units, as `maxLength` counts it; a line break counts as one character, though it is sent as two when the form submits.',
      'Auto-resize uses `field-sizing: content`. Where it is not supported, the component measures `scrollHeight` on input, value changes, form reset and width changes; the bounds (`rows`, `maxRows`) are the same.',
      'Invalid textareas use the danger border and focus ring, and a thicker border in forced-colors mode.',
    ],
  },
  tokens: [
    { name: '--nt-textarea-padding-x', description: 'Horizontal padding.' },
    { name: '--nt-textarea-padding-y', description: 'Vertical padding.' },
    { name: '--nt-textarea-radius', description: 'Corner radius.' },
    { name: '--nt-textarea-font-size', description: 'Text size.' },
    { name: '--nt-textarea-line-height', description: 'Line height, also the unit of `rows` and `maxRows`.' },
    { name: '--nt-textarea-border-width', description: 'Border width.' },
    { name: '--nt-textarea-bg', description: 'Background.' },
    { name: '--nt-textarea-fg', description: 'Text colour.' },
    { name: '--nt-textarea-border-color', description: 'Border colour (3:1 control border by default).' },
    { name: '--nt-textarea-border-color-hover', description: 'Border colour on hover.' },
    { name: '--nt-textarea-placeholder-color', description: 'Placeholder colour.' },
    { name: '--nt-textarea-shadow', description: 'Elevation of the textarea.' },
    { name: '--nt-textarea-count-color', description: 'Colour of the character count.' },
    { name: '--nt-textarea-count-font-size', description: 'Size of the character count.' },
  ],
  dependencies: { primitives: ['visually-hidden'], components: ['field'], npm: [] },
};
