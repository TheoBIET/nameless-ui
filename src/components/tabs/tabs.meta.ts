import type { ComponentMeta } from '../../meta/types.ts';

export const meta: ComponentMeta = {
  name: 'Tabs',
  slug: 'tabs',
  category: 'navigation',
  status: 'stable',
  since: '0.8.0',
  description:
    'Layered sections of content shown one at a time. Underline, pills and enclosed variants, two sizes, an animated active indicator, horizontal or vertical, automatic or manual activation.',
  whenToUse: [
    'Switching between related views of the same context (Overview / Activity / Settings) without leaving the page.',
    'Use `activationMode="manual"` when rendering a panel is expensive, so arrowing through tabs does not load each one.',
  ],
  whenNotToUse: [
    'Navigating between pages: use links in a navigation landmark; tabs do not change the URL.',
    'Sequential steps the user must complete in order: use a stepper.',
    'Content the user needs to compare side by side: show it together.',
  ],
  parts: [
    {
      name: 'Tabs',
      element: 'div',
      description: 'Root. Holds the selected value and the style shared by every part.',
      props: [
        { name: 'value', type: 'string', description: 'Selected tab (controlled).' },
        { name: 'defaultValue', type: 'string', description: 'Initially selected tab (uncontrolled).' },
        { name: 'onValueChange', type: '(value: string) => void', description: 'Called when the selection changes.' },
        {
          name: 'variant',
          type: "'underline' | 'pills' | 'enclosed'",
          default: "'underline'",
          description: 'Style of the list and active indicator.',
        },
        { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Tab height, padding and font size.' },
        {
          name: 'orientation',
          type: "'horizontal' | 'vertical'",
          default: "'horizontal'",
          description: 'Layout and which arrow keys move between tabs.',
        },
        {
          name: 'dir',
          type: "'ltr' | 'rtl'",
          description: 'Reading direction; mirrors Left / Right. Inherits from `DirectionProvider`.',
        },
        {
          name: 'activationMode',
          type: "'automatic' | 'manual'",
          default: "'automatic'",
          description: '`automatic` selects on focus; `manual` waits for Enter, Space or click.',
        },
      ],
      dataAttributes: [
        { name: 'data-variant', values: 'underline | pills | enclosed', description: 'Current variant.' },
        { name: 'data-size', values: 'sm | md', description: 'Current size.' },
        { name: 'data-orientation', values: 'horizontal | vertical', description: 'Orientation.' },
      ],
    },
    {
      name: 'TabsList',
      element: 'div (role="tablist")',
      description: 'The tabs and the animated active indicator. Label it with `aria-label` when no heading names it.',
      props: [
        { name: 'loop', type: 'boolean', default: 'true', description: 'Arrow keys wrap from last to first.' },
        { name: 'asChild', type: 'boolean', default: 'false', description: 'Render the single child instead.' },
      ],
      dataAttributes: [
        { name: 'data-indicator', values: 'present once measured', description: 'The sliding indicator is shown.' },
      ],
    },
    {
      name: 'TabsTrigger',
      element: 'button (role="tab")',
      description:
        'One tab. `aria-selected` and `aria-controls` are managed. Native `disabled` makes it unselectable and skipped by arrow keys.',
      props: [
        { name: 'value', type: 'string', required: true, description: 'Value of the panel it shows.' },
        { name: 'asChild', type: 'boolean', default: 'false', description: 'Render the single child instead.' },
      ],
      dataAttributes: [
        { name: 'data-state', values: 'active | inactive', description: 'Whether the tab is selected.' },
        { name: 'data-disabled', values: 'present when disabled', description: 'Disabled state.' },
        { name: 'data-orientation', values: 'horizontal | vertical', description: 'Orientation.' },
      ],
    },
    {
      name: 'TabsContent',
      element: 'div (role="tabpanel")',
      description:
        'The panel of one tab, labelled by it and focusable (`tabIndex=0`). Inactive panels stay in the DOM as an empty `hidden` element.',
      props: [
        { name: 'value', type: 'string', required: true, description: 'Value of the tab that shows it.' },
        {
          name: 'forceMount',
          type: 'boolean',
          default: 'false',
          description: 'Keep the children mounted (hidden) while inactive, e.g. to preserve form state.',
        },
        { name: 'asChild', type: 'boolean', default: 'false', description: 'Render the single child instead.' },
      ],
      dataAttributes: [
        { name: 'data-state', values: 'active | inactive', description: 'Whether the panel is shown.' },
        { name: 'data-orientation', values: 'horizontal | vertical', description: 'Orientation.' },
      ],
    },
  ],
  examples: [
    {
      title: 'Basic',
      code: `<Tabs defaultValue="overview">
  <TabsList aria-label="Project">
    <TabsTrigger value="overview">Overview</TabsTrigger>
    <TabsTrigger value="activity">Activity</TabsTrigger>
    <TabsTrigger value="settings">Settings</TabsTrigger>
  </TabsList>
  <TabsContent value="overview">…</TabsContent>
  <TabsContent value="activity">…</TabsContent>
  <TabsContent value="settings">…</TabsContent>
</Tabs>`,
    },
    {
      title: 'Segmented (enclosed, small)',
      code: `<Tabs variant="enclosed" size="sm" defaultValue="week">
  <TabsList aria-label="Range">
    <TabsTrigger value="day">Day</TabsTrigger>
    <TabsTrigger value="week">Week</TabsTrigger>
    <TabsTrigger value="month">Month</TabsTrigger>
  </TabsList>
  …
</Tabs>`,
    },
    {
      title: 'Controlled, manual activation',
      description: 'Arrow keys move focus only; Enter or Space shows the panel.',
      code: `import { useState } from 'react';

const [tab, setTab] = useState('code');

<Tabs value={tab} onValueChange={setTab} activationMode="manual">
  …
</Tabs>`,
    },
    {
      title: 'Vertical',
      code: `<Tabs orientation="vertical" variant="pills" defaultValue="profile">…</Tabs>`,
    },
  ],
  accessibility: {
    pattern: 'https://www.w3.org/WAI/ARIA/apg/patterns/tabs/',
    keyboard: [
      { keys: 'Tab', description: 'Moves into the tab list onto the selected tab, then to the active panel.' },
      {
        keys: 'ArrowRight / ArrowLeft',
        description: 'Horizontal: next / previous tab, wrapping (mirrored in RTL). Selects it in automatic mode.',
      },
      { keys: 'ArrowDown / ArrowUp', description: 'Vertical: next / previous tab, wrapping.' },
      { keys: 'Home / End', description: 'First / last tab.' },
      { keys: 'Enter / Space', description: 'Selects the focused tab (manual mode).' },
    ],
    notes: [
      '`tablist` > `tab` > `tabpanel` roles; `aria-selected`, `aria-controls`, `aria-labelledby` and `aria-orientation` are managed.',
      'One tab stop for the whole list (roving tabindex); disabled tabs are skipped.',
      'Panels are focusable so keyboard users reach panels without interactive content.',
      'Name the list with `aria-label` (or `aria-labelledby` a heading) when several tab sets share a page.',
      'The indicator is decorative (`aria-hidden`); it slides with motion tokens and jumps under reduced motion.',
      'Forced-colors mode draws the indicator with `Highlight`.',
      'The server render outputs the selected panel and marks the active tab before JavaScript loads.',
    ],
  },
  tokens: [
    { name: '--nt-tabs-trigger-height', description: 'Tab minimum height.' },
    { name: '--nt-tabs-trigger-padding-x', description: 'Tab horizontal padding.' },
    { name: '--nt-tabs-trigger-gap', description: 'Space between an icon and the label.' },
    { name: '--nt-tabs-trigger-radius', description: 'Tab corner radius (pills, enclosed).' },
    { name: '--nt-tabs-font-size', description: 'Label size.' },
    { name: '--nt-tabs-font-weight', description: 'Label weight.' },
    { name: '--nt-tabs-list-gap', description: 'Space between tabs.' },
    { name: '--nt-tabs-list-padding', description: 'Padding of the list (enclosed track).' },
    { name: '--nt-tabs-list-bg', description: 'List background (enclosed track).' },
    { name: '--nt-tabs-list-radius', description: 'List corner radius.' },
    { name: '--nt-tabs-list-border-color', description: 'Baseline under the list (underline).' },
    { name: '--nt-tabs-fg', description: 'Inactive label colour.' },
    { name: '--nt-tabs-fg-hover', description: 'Hovered label colour.' },
    { name: '--nt-tabs-fg-active', description: 'Active label colour.' },
    { name: '--nt-tabs-indicator-color', description: 'Indicator colour (bar, pill or raised segment).' },
    { name: '--nt-tabs-indicator-thickness', description: 'Underline bar thickness.' },
    { name: '--nt-tabs-indicator-radius', description: 'Indicator corner radius.' },
    { name: '--nt-tabs-indicator-shadow', description: 'Indicator elevation (enclosed).' },
    { name: '--nt-tabs-indicator-duration', description: 'Slide duration (0 under reduced motion).' },
    { name: '--nt-tabs-indicator-easing', description: 'Slide easing.' },
    { name: '--nt-tabs-content-padding', description: 'Space between the list and the panel.' },
  ],
  dependencies: { primitives: ['tabs'], components: [], npm: [] },
};
