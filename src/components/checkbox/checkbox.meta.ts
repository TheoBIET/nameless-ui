import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'Checkbox',
  slug: 'checkbox',
  category: 'forms',
  status: 'stable',
  since: '0.6.0',
  description:
    'A tri-state checkbox (checked, unchecked, indeterminate) that works in native forms: name, value, required validation and reset.',
  whenToUse: [
    'Independent yes / no choices that take effect when a form is submitted.',
    'Selecting several items from a list; use `"indeterminate"` for a "select all" checkbox over a partial selection.',
  ],
  whenNotToUse: [
    'A setting that applies immediately: use `Switch`.',
    'One choice among several exclusive options: use a RadioGroup.',
  ],
  parts: [
    {
      name: 'Checkbox',
      element: 'button',
      description:
        'A `<button role="checkbox">` with the check / dash indicator, followed by a hidden native checkbox inside forms. Label it with `Field` + `FieldLabel`, a wrapping `<label>`, or `aria-label`.',
      props: [
        {
          name: 'checked',
          type: "boolean | 'indeterminate'",
          description: 'Controlled state.',
        },
        {
          name: 'defaultChecked',
          type: "boolean | 'indeterminate'",
          default: 'false',
          description: 'Initial state when uncontrolled; restored by a form reset.',
        },
        {
          name: 'onCheckedChange',
          type: "(checked: boolean | 'indeterminate') => void",
          description: 'Called with the new state. Indeterminate always toggles to `true`.',
        },
        {
          name: 'disabled',
          type: 'boolean',
          default: 'false',
          description: 'Disables the checkbox. Inherited from `Field`.',
        },
        {
          name: 'required',
          type: 'boolean',
          default: 'false',
          description:
            'Must be checked for the form to submit (`aria-required`, native validation). Inherited from `Field`.',
        },
        {
          name: 'invalid',
          type: 'boolean',
          default: 'false',
          description: 'Sets `aria-invalid` and the danger colours. Inherited from `Field`.',
        },
        { name: 'name', type: 'string', description: 'Name submitted with the form.' },
        { name: 'value', type: 'string', default: "'on'", description: 'Value submitted when checked.' },
        { name: 'form', type: 'string', description: 'Id of the owning `<form>` when the checkbox is outside it.' },
      ],
      dataAttributes: [
        { name: 'data-state', values: 'checked | unchecked | indeterminate', description: 'Current state.' },
        { name: 'data-disabled', values: 'present when disabled', description: 'Disabled state.' },
      ],
    },
  ],
  examples: [
    {
      title: 'In a field',
      description:
        'Inside a `Field` the checkbox is laid out before its label, with the description and error under it.',
      code: `<Field required>
  <Checkbox name="terms" />
  <FieldLabel>I accept the terms</FieldLabel>
  <FieldDescription>You can withdraw at any time.</FieldDescription>
</Field>`,
    },
    {
      title: 'Wrapped in a label',
      code: `<Label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
  <Checkbox name="remember" /> Remember me
</Label>`,
    },
    {
      title: 'Select all',
      code: `import { useState } from 'react';

const items = ['mail', 'calendar', 'files'];
const [selected, setSelected] = useState<string[]>([]);
const all = selected.length === items.length;
const some = selected.length > 0 && !all;
<Checkbox
  aria-label="Select all"
  checked={all ? true : some ? 'indeterminate' : false}
  onCheckedChange={(checked) => setSelected(checked === true ? items : [])}
/>`,
    },
  ],
  accessibility: {
    pattern: 'https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/',
    keyboard: [
      { keys: 'Space', description: 'Toggles the checkbox. An indeterminate checkbox becomes checked.' },
      { keys: 'Enter', description: 'Does nothing, as the APG prescribes (it submits nothing either).' },
    ],
    notes: [
      '`role="checkbox"` with `aria-checked` `true`, `false` or `mixed`; `aria-required` and `aria-invalid` follow the field.',
      'A `<label for>` (e.g. `FieldLabel`) names it and toggles it on click.',
      'Inside a form, a hidden native checkbox (`aria-hidden`, not focusable) mirrors the state for `FormData`, `required` validation and reset; it re-dispatches `click`, `input` and `change` so form-level listeners see changes, and a reset stays silent like a native one.',
      'When native validation tries to focus the hidden input, focus moves to the visible checkbox.',
      'The pointer target extends beyond the box for touch; the indicator is an inline SVG hidden from assistive technology.',
      'Forced-colors mode uses system colours (`Highlight` when checked); the mark is drawn with the motion tokens and only fades under reduced motion.',
    ],
  },
  tokens: [
    { name: '--nt-checkbox-size', description: 'Width and height of the box.' },
    { name: '--nt-checkbox-radius', description: 'Corner radius.' },
    { name: '--nt-checkbox-border-width', description: 'Border width.' },
    { name: '--nt-checkbox-bg', description: 'Background while unchecked.' },
    { name: '--nt-checkbox-border-color', description: 'Border colour while unchecked (3:1 control border).' },
    { name: '--nt-checkbox-border-color-hover', description: 'Border colour on hover.' },
    { name: '--nt-checkbox-checked-bg', description: 'Background and border when checked or indeterminate.' },
    { name: '--nt-checkbox-checked-fg', description: 'Indicator colour.' },
    { name: '--nt-checkbox-indicator-stroke', description: 'Stroke width of the check and dash (16-unit viewBox).' },
    { name: '--nt-checkbox-hit-area', description: 'Extra pointer target around the box.' },
  ],
  dependencies: { primitives: ['checkbox'], components: ['field'], npm: [] },
};
