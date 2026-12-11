import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'Field',
  slug: 'field',
  category: 'forms',
  status: 'stable',
  since: '0.5.0',
  description:
    'Groups a label, a control, a description and an error message, and wires their ids and states into the control. Also ships the standalone `Label`.',
  whenToUse: [
    'Any form control that needs a visible label, help text or a validation message.',
    'Set `invalid`, `required` or `disabled` once on the field: the control, the label and the error follow.',
  ],
  whenNotToUse: [
    'A control labelled by surrounding content only (a search box in a toolbar): give it `aria-label` instead.',
    'A group of controls (radio group, checkbox list): use a `<fieldset>` with a `<legend>`.',
  ],
  parts: [
    {
      name: 'Field',
      element: 'div',
      description:
        'Root. Provides ids and states to `Input`, `Checkbox`, `Switch` and the parts below. A control is disabled, required or invalid when it or its field is.',
      props: [
        {
          name: 'invalid',
          type: 'boolean',
          default: 'false',
          description: 'Sets `aria-invalid` on the control and renders `FieldError`.',
        },
        {
          name: 'required',
          type: 'boolean',
          default: 'false',
          description: 'Sets `required` on the control and a decorative mark on the label.',
        },
        {
          name: 'disabled',
          type: 'boolean',
          default: 'false',
          description: 'Disables the control and dims the label.',
        },
      ],
      dataAttributes: [
        { name: 'data-invalid', values: 'present when invalid', description: 'Invalid state.' },
        { name: 'data-required', values: 'present when required', description: 'Required state.' },
        { name: 'data-disabled', values: 'present when disabled', description: 'Disabled state.' },
      ],
    },
    {
      name: 'FieldLabel',
      element: 'label',
      description: 'Native `<label>` whose `htmlFor` targets the control. Clicking it focuses or toggles the control.',
      props: [],
      dataAttributes: [
        { name: 'data-required', values: 'present when required', description: 'Shows the required mark.' },
        { name: 'data-disabled', values: 'present when disabled', description: 'Disabled state.' },
      ],
    },
    {
      name: 'FieldDescription',
      element: 'p',
      description: 'Help text, added to the control `aria-describedby` while mounted.',
      props: [],
    },
    {
      name: 'FieldError',
      element: 'p',
      description:
        'Error message, rendered only while the field is invalid, added to `aria-describedby` and announced politely through the shared live announcer.',
      props: [],
    },
    {
      name: 'Label',
      element: 'label',
      description: 'Standalone native `<label>` for controls outside a `Field`.',
      props: [
        { name: 'required', type: 'boolean', default: 'false', description: 'Shows a decorative required mark.' },
        { name: 'disabled', type: 'boolean', default: 'false', description: 'Dims the label.' },
      ],
      dataAttributes: [
        { name: 'data-required', values: 'present when required', description: 'Shows the required mark.' },
        { name: 'data-disabled', values: 'present when disabled', description: 'Disabled state.' },
      ],
    },
  ],
  examples: [
    {
      title: 'Field with validation',
      code: `import { useState } from 'react';

const [error, setError] = useState('');

<Field invalid={!!error} required>
  <FieldLabel>Email</FieldLabel>
  <Input
    type="email"
    name="email"
    onBlur={(event) => setError(event.currentTarget.validity.valid ? '' : 'Enter a valid email address.')}
  />
  <FieldDescription>We only use it to sign you in.</FieldDescription>
  <FieldError>{error}</FieldError>
</Field>`,
    },
    {
      title: 'Standalone label',
      code: `<Label htmlFor="city">City</Label>
<Input id="city" name="city" />`,
    },
  ],
  accessibility: {
    keyboard: [],
    notes: [
      'The label is a native `<label for>`: it names the control and extends its click target.',
      '`aria-describedby` lists only the description and error that are actually rendered.',
      'An error that appears after interaction, or whose text changes, is announced politely through the shared live announcer (`announce()`), which a modal does not hide (never `role="alert"`, which would interrupt typing); an error present on first render is read with the control.',
      'The required asterisk is decorative (`content: "*" / ""`); the control carries the native `required` state.',
      'A control rendered with its own `id` registers it, so the label keeps pointing at it.',
    ],
  },
  tokens: [
    { name: '--nt-field-gap', description: 'Space between label, control, description and error.' },
    { name: '--nt-field-description-color', description: 'Description text colour.' },
    { name: '--nt-field-description-font-size', description: 'Description text size.' },
    { name: '--nt-field-error-color', description: 'Error text colour.' },
    { name: '--nt-field-error-font-size', description: 'Error text size.' },
    { name: '--nt-label-color', description: 'Label text colour.' },
    { name: '--nt-label-font-size', description: 'Label text size.' },
    { name: '--nt-label-font-weight', description: 'Label weight.' },
    { name: '--nt-label-required-color', description: 'Colour of the required mark.' },
  ],
  dependencies: { primitives: [], components: [], npm: [] },
};
