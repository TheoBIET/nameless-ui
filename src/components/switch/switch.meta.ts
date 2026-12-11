import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'Switch',
  slug: 'switch',
  category: 'forms',
  status: 'stable',
  since: '0.7.0',
  description:
    'An on / off switch for settings that take effect at once. Two sizes, and native form support: name, value, required validation and reset.',
  whenToUse: ['Turning a feature or a preference on or off immediately (notifications, dark mode, Wi-Fi).'],
  whenNotToUse: [
    'A choice confirmed later by submitting a form, or an "I agree" box: use `Checkbox`.',
    'A partial or mixed state: use `Checkbox` with `"indeterminate"`.',
  ],
  parts: [
    {
      name: 'Switch',
      element: 'button',
      description:
        'A `<button role="switch">` with a sliding thumb, followed by a hidden native checkbox inside forms. Label it with `Field` + `FieldLabel`, a wrapping `<label>`, or `aria-label`.',
      props: [
        { name: 'checked', type: 'boolean', description: 'Controlled state.' },
        {
          name: 'defaultChecked',
          type: 'boolean',
          default: 'false',
          description: 'Initial state when uncontrolled; restored by a form reset.',
        },
        { name: 'onCheckedChange', type: '(checked: boolean) => void', description: 'Called with the new state.' },
        { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Track and thumb size.' },
        {
          name: 'disabled',
          type: 'boolean',
          default: 'false',
          description: 'Disables the switch. Inherited from `Field`.',
        },
        {
          name: 'required',
          type: 'boolean',
          default: 'false',
          description:
            'Must be on for the form to submit (`aria-required`, native validation). Inherited from `Field`.',
        },
        {
          name: 'invalid',
          type: 'boolean',
          default: 'false',
          description: 'Sets `aria-invalid` and the danger colours. Inherited from `Field`.',
        },
        { name: 'name', type: 'string', description: 'Name submitted with the form.' },
        { name: 'value', type: 'string', default: "'on'", description: 'Value submitted when on.' },
        { name: 'form', type: 'string', description: 'Id of the owning `<form>` when the switch is outside it.' },
      ],
      dataAttributes: [
        { name: 'data-state', values: 'checked | unchecked', description: 'Current state (also on the thumb).' },
        { name: 'data-size', values: 'sm | md', description: 'Current size.' },
        { name: 'data-disabled', values: 'present when disabled', description: 'Disabled state.' },
      ],
    },
  ],
  examples: [
    {
      title: 'In a field',
      description: 'Inside a `Field` the switch is laid out before its label, with the description and error under it.',
      code: `<Field>
  <Switch name="notifications" defaultChecked />
  <FieldLabel>Notifications</FieldLabel>
  <FieldDescription>Mentions and replies only.</FieldDescription>
</Field>`,
    },
    {
      title: 'Controlled',
      code: `import { useState } from 'react';

const [dark, setDark] = useState(false);
<Switch aria-label="Dark mode" checked={dark} onCheckedChange={setDark} size="sm" />`,
    },
  ],
  accessibility: {
    pattern: 'https://www.w3.org/WAI/ARIA/apg/patterns/switch/',
    keyboard: [
      { keys: 'Space', description: 'Toggles the switch.' },
      { keys: 'Enter', description: 'Toggles the switch.' },
    ],
    notes: [
      '`role="switch"` with `aria-checked` `true` or `false`; `aria-required` and `aria-invalid` follow the field.',
      'A `<label for>` (e.g. `FieldLabel`) names it and toggles it on click. Keep the label constant; do not change it to describe the state.',
      'Inside a form, a hidden native checkbox (`aria-hidden`, not focusable) mirrors the state for `FormData`, `required` validation and reset, shared with Checkbox (`BubbleInput`).',
      'State is not conveyed by colour alone: the thumb position changes too, and forced-colors mode uses system colours.',
      'The thumb slides with the motion tokens, so it moves instantly under `prefers-reduced-motion`. Right-to-left layouts slide the other way.',
      'The pointer target extends beyond the track for touch.',
    ],
  },
  tokens: [
    { name: '--nt-switch-width', description: 'Track width.' },
    { name: '--nt-switch-height', description: 'Track height; the thumb size derives from it.' },
    { name: '--nt-switch-padding', description: 'Gap between the track edge and the thumb.' },
    { name: '--nt-switch-border-width', description: 'Track border width.' },
    { name: '--nt-switch-radius', description: 'Track and thumb radius.' },
    { name: '--nt-switch-track-bg', description: 'Track colour while off (3:1 control colour).' },
    { name: '--nt-switch-track-checked-bg', description: 'Track colour while on.' },
    { name: '--nt-switch-border-color', description: 'Track border colour (follows the track; danger when invalid).' },
    { name: '--nt-switch-thumb-bg', description: 'Thumb colour while off.' },
    { name: '--nt-switch-thumb-checked-bg', description: 'Thumb colour while on.' },
    { name: '--nt-switch-thumb-shadow', description: 'Thumb elevation (none by default).' },
    { name: '--nt-switch-thumb-size', description: 'Thumb diameter (derived).' },
    { name: '--nt-switch-duration', description: 'Duration of the slide and colour transitions.' },
    { name: '--nt-switch-hit-area', description: 'Extra pointer target around the track.' },
  ],
  dependencies: { primitives: ['switch'], components: ['field'], npm: [] },
};
