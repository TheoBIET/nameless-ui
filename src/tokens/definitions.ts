import { CHART_DEFAULTS } from './chart-defaults.ts';
import { ref } from './prefix.ts';
import type { TokenCategory, TokenDefinition } from './types.ts';

/* -------------------------------------------------------------------------------------------------
 * Tier 1 — foundation tokens: the few dozen knobs a project edits to change its whole identity.
 * Colours use light-dark(): one declaration covers both modes, resolved where the colour is used.
 * -----------------------------------------------------------------------------------------------*/

function foundation(name: string, category: TokenCategory, value: string, description: string): TokenDefinition {
  return { name, tier: 'foundation', category, value, description };
}

function semantic(name: string, category: TokenCategory, value: string, description: string): TokenDefinition {
  return { name, tier: 'semantic', category, value, description };
}

const mix = (a: string, percent: number, b: string): string => `color-mix(in oklab, ${a} ${percent}%, ${b})`;

export const SYSTEM_SANS =
  'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
export const SYSTEM_MONO = 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';

export const foundationTokens: TokenDefinition[] = [
  // Colour
  foundation('background', 'color', 'light-dark(#ffffff, #0a0a0b)', 'Page background.'),
  foundation(
    'foreground',
    'color',
    'light-dark(#18181b, #f4f4f5)',
    'Default text colour; also tints neutral surfaces.',
  ),
  foundation('primary', 'color', 'light-dark(#18181b, #f4f4f5)', 'Brand / primary action colour.'),
  foundation('primary-foreground', 'color', 'light-dark(#ffffff, #18181b)', 'Text and icons on the primary colour.'),
  foundation('success', 'color', 'light-dark(#15803d, #4ade80)', 'Positive status.'),
  foundation('success-foreground', 'color', 'light-dark(#ffffff, #052e16)', 'Text on the success colour.'),
  foundation('warning', 'color', 'light-dark(#b45309, #fbbf24)', 'Cautionary status.'),
  foundation('warning-foreground', 'color', 'light-dark(#ffffff, #3b1d02)', 'Text on the warning colour.'),
  foundation('danger', 'color', 'light-dark(#dc2626, #f87171)', 'Destructive actions and errors.'),
  foundation('danger-foreground', 'color', 'light-dark(#ffffff, #450a0a)', 'Text on the danger colour.'),
  foundation('info', 'color', 'light-dark(#2563eb, #60a5fa)', 'Informational status.'),
  foundation('info-foreground', 'color', 'light-dark(#ffffff, #0b1a3a)', 'Text on the info colour.'),
  foundation('shadow-color', 'shadow', '#000000', 'Base colour of every shadow.'),

  // Typography
  foundation('font-family', 'typography', SYSTEM_SANS, 'Body and UI font stack.'),
  foundation('font-family-display', 'typography', ref('font-family'), 'Headings font stack.'),
  foundation('font-family-mono', 'typography', SYSTEM_MONO, 'Code and keyboard font stack.'),
  foundation('font-size', 'typography', '0.875rem', 'Base UI font size; the whole type scale derives from it.'),
  foundation('font-scale', 'typography', '1.2', 'Ratio between two steps of the heading scale.'),
  foundation('line-height', 'typography', '1.5', 'Body line height.'),
  foundation('font-weight-heading', 'typography', '600', 'Weight of headings.'),
  foundation('heading-letter-spacing', 'typography', '-0.015em', 'Tracking of headings.'),

  // Space and size
  foundation('spacing', 'spacing', '0.25rem', 'Base spacing unit; every space step is a multiple of it.'),
  foundation(
    'density',
    'spacing',
    '1',
    'Multiplies control sizes and spacing: 0.85 compact, 1 default, 1.15 comfortable.',
  ),
  foundation('control-height', 'sizing', '2.25rem', 'Height of a medium control before density.'),

  // Shape
  foundation('radius', 'radius', '0.5rem', 'Base corner radius; every radius step derives from it.'),
  foundation('border-width', 'border', '1px', 'Default border width.'),
  foundation('shadow-strength', 'shadow', '0.1', 'Opacity factor of shadows: 0 flat, 0.1 soft, 0.3 strong.'),

  // Motion
  foundation('motion-duration', 'motion', '160ms', 'Base duration of transitions.'),
  foundation(
    'motion-scale',
    'motion',
    '1',
    'Multiplies every duration but loops (spinners): 0 disables motion, 2 slows it down.',
  ),
  foundation('motion-easing', 'motion', 'cubic-bezier(0.2, 0, 0, 1)', 'Default easing curve.'),
  foundation('motion-distance', 'motion', '8px', 'How far an element travels as it enters; exits travel half as far.'),
  foundation('motion-scale-enter', 'motion', '0.97', 'Scale an element grows from as it enters.'),
  foundation(
    'motion-scale-exit',
    'motion',
    '0.99',
    'Scale an element shrinks to as it leaves: less than it enters from.',
  ),
  foundation('motion-blur', 'motion', '2px', 'Blur of a content swap (a label or an icon that changes); 4px at most.'),
  foundation('motion-stagger', 'motion', '40ms', 'Delay between two items that enter in sequence.'),
  foundation(
    'press-scale',
    'motion',
    '0.97',
    'Scale of a pressed control; wide controls press half as deep, icon buttons a third deeper.',
  ),

  // Focus
  foundation('focus-ring-width', 'focus', '2px', 'Width of the keyboard focus outline.'),
  foundation('focus-ring-offset', 'focus', '2px', 'Gap between an element and its focus outline.'),
];

/* -------------------------------------------------------------------------------------------------
 * Tier 2 — semantic tokens, derived from the foundation. Components only use these.
 * -----------------------------------------------------------------------------------------------*/

const fg = ref('foreground');
const bg = ref('background');

/** Tones that get a full solid/soft/text/border palette. */
export const TONES = ['primary', 'neutral', 'success', 'warning', 'danger', 'info'] as const;
export type Tone = (typeof TONES)[number];

function tonePalette(tone: Tone): TokenDefinition[] {
  const base = ref(tone);
  const on = ref(`${tone}-foreground`);
  return [
    semantic(`${tone}-hover`, 'color', mix(base, 88, on), `Hovered ${tone} surface.`),
    semantic(`${tone}-active`, 'color', mix(base, 78, on), `Pressed ${tone} surface.`),
    semantic(`${tone}-soft`, 'color', mix(base, 12, bg), `Low-emphasis ${tone} background.`),
    semantic(`${tone}-soft-hover`, 'color', mix(base, 20, bg), `Hovered low-emphasis ${tone} background.`),
    semantic(`${tone}-text`, 'color', mix(base, 82, fg), `${tone} text on neutral or soft backgrounds.`),
    semantic(`${tone}-border`, 'color', mix(base, 50, bg), `${tone} borders and outlines.`),
  ];
}

function scaleStep(power: number): string {
  return power === 0 ? ref('font-size') : `calc(${ref('font-size')} * pow(${ref('font-scale')}, ${power}))`;
}

function space(step: number): string {
  return `calc(${ref('spacing')} * ${step} * ${ref('density')})`;
}

function shadowColor(factor: number): string {
  return `color-mix(in srgb, ${ref('shadow-color')} calc(${ref('shadow-strength')} * ${factor * 100}%), transparent)`;
}

function duration(factor: number): string {
  return `calc(${ref('motion-duration')} * ${factor} * ${ref('motion-scale')} * ${ref('motion-reduce')})`;
}

/** A scale that moves `factor` times as far from 1 as the foundation one, and stays at 1 under reduced motion. */
function reducedScale(name: string, factor = 1): string {
  const depth = factor === 1 ? `(1 - ${ref(name)})` : `(1 - ${ref(name)}) * ${factor}`;
  return `calc(1 - ${depth} * ${ref('motion-reduce')})`;
}

const SPACE_STEPS: Array<[string, number]> = [
  ['0-5', 0.5],
  ['1', 1],
  ['1-5', 1.5],
  ['2', 2],
  ['3', 3],
  ['4', 4],
  ['5', 5],
  ['6', 6],
  ['8', 8],
  ['10', 10],
  ['12', 12],
  ['16', 16],
  ['20', 20],
  ['24', 24],
];

export const semanticTokens: TokenDefinition[] = [
  // Neutral tone is derived from the page colours.
  semantic('neutral', 'color', fg, 'Solid neutral surface (inverted).'),
  semantic('neutral-foreground', 'color', bg, 'Text on the solid neutral surface.'),

  // Surfaces
  semantic('surface', 'color', bg, 'Default surface.'),
  semantic('surface-subtle', 'color', mix(fg, 3, bg), 'Slightly tinted surface (page sections, table stripes).'),
  semantic('surface-muted', 'color', mix(fg, 6, bg), 'Muted surface (inputs at rest in filled styles, tracks).'),
  semantic('surface-hover', 'color', mix(fg, 6, bg), 'Hover background of ghost and subtle controls.'),
  semantic('surface-active', 'color', mix(fg, 10, bg), 'Pressed background of ghost and subtle controls.'),
  semantic('surface-raised', 'color', `light-dark(${bg}, ${mix(fg, 6, bg)})`, 'Popovers, menus, dialogs.'),
  semantic('overlay', 'color', 'light-dark(rgb(0 0 0 / 0.4), rgb(0 0 0 / 0.6))', 'Backdrop behind modal layers.'),

  // Text
  semantic('text', 'color', fg, 'Primary text.'),
  semantic('text-muted', 'color', mix(fg, 70, bg), 'Secondary text (descriptions, labels of secondary importance).'),
  semantic('text-subtle', 'color', mix(fg, 58, bg), 'Tertiary text (placeholders, hints); still AA on the page.'),
  semantic('text-disabled', 'color', mix(fg, 38, bg), 'Disabled text (exempt from contrast requirements).'),

  // Borders
  semantic('border', 'color', mix(fg, 12, bg), 'Decorative borders and separators.'),
  semantic('border-strong', 'color', mix(fg, 22, bg), 'Emphasised decorative borders.'),
  semantic('border-control', 'color', mix(fg, 45, bg), 'Borders that identify a control (3:1 against the page).'),
  semantic('border-width-strong', 'border', `calc(${ref('border-width')} * 2)`, 'Emphasised border width.'),

  ...TONES.flatMap(tonePalette),

  // Charts: oklch() literals generated from the accent by chartPalette() (ADR-022 §3), per theme, by scripts/generate.ts.
  ...[1, 2, 3, 4, 5].map((step) =>
    semantic(
      `chart-${step}`,
      'color',
      CHART_DEFAULTS[`chart-${step}`] ?? '',
      step === 1
        ? 'Chart series 1: the accent, at 3:1 or more.'
        : `Chart series ${step}, apart from the others under colour-vision deficiencies.`,
    ),
  ),
  ...[1, 2, 3, 4, 5].map((step) =>
    semantic(
      `chart-sequential-${step}`,
      'color',
      CHART_DEFAULTS[`chart-sequential-${step}`] ?? '',
      `Sequential chart step ${step} of 5, faintest to strongest.`,
    ),
  ),

  // Focus
  semantic('focus-ring-color', 'focus', ref('primary'), 'Colour of the keyboard focus outline.'),
  semantic(
    'focus-ring',
    'focus',
    `${ref('focus-ring-width')} solid ${ref('focus-ring-color')}`,
    'Outline shorthand for :focus-visible.',
  ),

  // Type scale
  semantic('text-xs', 'typography', `calc(${ref('font-size')} * 0.857)`, 'Extra small text (≈12px at 14px base).'),
  semantic('text-sm', 'typography', `calc(${ref('font-size')} * 0.929)`, 'Small text (≈13px at 14px base).'),
  semantic('text-md', 'typography', scaleStep(0), 'Body and UI text.'),
  semantic('text-lg', 'typography', scaleStep(1), 'Large text, small headings.'),
  semantic('text-xl', 'typography', scaleStep(2), 'Heading level 4.'),
  semantic('text-2xl', 'typography', scaleStep(3), 'Heading level 3.'),
  semantic('text-3xl', 'typography', scaleStep(4), 'Heading level 2.'),
  semantic('text-4xl', 'typography', scaleStep(5), 'Heading level 1.'),
  semantic('text-5xl', 'typography', scaleStep(6), 'Display text.'),
  semantic('leading-tight', 'typography', '1.2', 'Headings line height.'),
  semantic('leading-snug', 'typography', '1.35', 'Compact UI text line height.'),
  semantic('leading-normal', 'typography', ref('line-height'), 'Body line height.'),
  semantic('leading-relaxed', 'typography', '1.7', 'Long-form reading line height.'),
  semantic('weight-regular', 'typography', '400', 'Regular weight.'),
  semantic('weight-medium', 'typography', '500', 'Medium weight (controls, labels).'),
  semantic('weight-semibold', 'typography', '600', 'Semibold weight.'),
  semantic('weight-bold', 'typography', '700', 'Bold weight.'),

  // Space
  ...SPACE_STEPS.map(([name, step]) =>
    semantic(`space-${name}`, 'spacing', space(step), `${step} × spacing unit, scaled by density.`),
  ),

  // Control sizing
  semantic(
    'control-height-sm',
    'sizing',
    `calc(${ref('control-height')} * 0.778 * ${ref('density')})`,
    'Small control height.',
  ),
  semantic(
    'control-height-md',
    'sizing',
    `calc(${ref('control-height')} * ${ref('density')})`,
    'Medium control height.',
  ),
  semantic(
    'control-height-lg',
    'sizing',
    `calc(${ref('control-height')} * 1.222 * ${ref('density')})`,
    'Large control height.',
  ),
  semantic('control-padding-sm', 'sizing', space(2.5), 'Horizontal padding of small controls.'),
  semantic('control-padding-md', 'sizing', space(3.5), 'Horizontal padding of medium controls.'),
  semantic('control-padding-lg', 'sizing', space(4.5), 'Horizontal padding of large controls.'),
  semantic('icon-size-sm', 'sizing', '0.875rem', 'Small icons.'),
  semantic('icon-size-md', 'sizing', '1rem', 'Default icons.'),
  semantic('icon-size-lg', 'sizing', '1.25rem', 'Large icons.'),

  // Radius
  semantic('radius-none', 'radius', '0', 'No rounding.'),
  semantic('radius-sm', 'radius', `calc(${ref('radius')} * 0.5)`, 'Small rounding (badges, checkboxes).'),
  semantic('radius-md', 'radius', ref('radius'), 'Default rounding (controls).'),
  semantic('radius-lg', 'radius', `calc(${ref('radius')} * 1.5)`, 'Surface rounding (cards, popovers).'),
  semantic('radius-xl', 'radius', `calc(${ref('radius')} * 2)`, 'Large surface rounding (dialogs).'),
  semantic('radius-full', 'radius', '9999px', 'Pills and circles.'),
  semantic('radius-control', 'radius', ref('radius-md'), 'Rounding of buttons, inputs, selects.'),
  semantic('radius-surface', 'radius', ref('radius-lg'), 'Rounding of cards, popovers, menus.'),

  // Shadows
  semantic('shadow-xs', 'shadow', `0 1px 2px ${shadowColor(0.5)}`, 'Hairline elevation (controls).'),
  semantic('shadow-sm', 'shadow', `0 1px 3px ${shadowColor(1)}, 0 1px 2px ${shadowColor(0.6)}`, 'Low elevation.'),
  semantic(
    'shadow-md',
    'shadow',
    `0 4px 8px -2px ${shadowColor(1)}, 0 2px 4px -2px ${shadowColor(0.6)}`,
    'Medium elevation (cards on hover).',
  ),
  semantic(
    'shadow-lg',
    'shadow',
    `0 12px 24px -6px ${shadowColor(1.2)}, 0 4px 8px -4px ${shadowColor(0.6)}`,
    'High elevation (popovers, menus).',
  ),
  semantic('shadow-xl', 'shadow', `0 24px 48px -12px ${shadowColor(1.8)}`, 'Highest elevation (dialogs).'),
  semantic('shadow-control', 'shadow', ref('shadow-xs'), 'Elevation of raised controls.'),
  semantic('shadow-popover', 'shadow', ref('shadow-lg'), 'Elevation of popovers, menus, tooltips.'),
  semantic('shadow-dialog', 'shadow', ref('shadow-xl'), 'Elevation of dialogs and drawers.'),

  // Motion
  semantic(
    'motion-reduce',
    'motion',
    '1',
    'Set to 0 under prefers-reduced-motion: zeroes the duration steps and every movement token.',
  ),
  semantic('duration-fast', 'motion', duration(0.6), 'Micro-interactions (hover, press).'),
  semantic('duration-normal', 'motion', duration(1), 'Default transitions.'),
  semantic('duration-slow', 'motion', duration(1.6), 'Enter/exit of overlays.'),
  semantic('duration-slower', 'motion', duration(2.4), 'Large surfaces (drawers, page transitions).'),
  semantic('ease-standard', 'motion', ref('motion-easing'), 'Default easing.'),
  semantic('ease-out', 'motion', 'cubic-bezier(0.16, 1, 0.3, 1)', 'Entering elements.'),
  semantic('ease-in', 'motion', 'cubic-bezier(0.7, 0, 0.84, 0)', 'Exiting elements.'),
  semantic('ease-in-out', 'motion', 'cubic-bezier(0.65, 0, 0.35, 1)', 'Elements moving on screen.'),
  semantic(
    'ease-overshoot',
    'motion',
    ref('ease-out'),
    'Playful feedback only, never state (checkbox, switch, progress): equals ease-out unless a theme opts in.',
  ),
  semantic('ease-drawer', 'motion', 'cubic-bezier(0.32, 0.72, 0, 1)', 'Surfaces that slide their full size (drawers).'),
  // Enter and exit (ADR-023): exits are faster and travel less. Under reduced motion the movement tokens below drop to
  // nothing and the fade stays, at the fast duration.
  semantic(
    'duration-enter',
    'motion',
    `calc(${ref('motion-duration')} * ${ref('motion-scale')} * (0.6 + 0.4 * ${ref('motion-reduce')}))`,
    'An element appearing: the normal duration, the fast one under reduced motion (it only fades then).',
  ),
  semantic(
    'duration-exit',
    'motion',
    `calc(${ref('motion-duration')} * 0.6 * ${ref('motion-scale')})`,
    'An element leaving: the fast duration, kept under reduced motion (it only fades then).',
  ),
  semantic(
    'enter-distance',
    'motion',
    `calc(${ref('motion-distance')} * ${ref('motion-reduce')})`,
    'Distance an entering element travels; 0 under reduced motion.',
  ),
  semantic(
    'exit-distance',
    'motion',
    `calc(${ref('motion-distance')} * 0.5 * ${ref('motion-reduce')})`,
    'Distance a leaving element travels; 0 under reduced motion.',
  ),
  semantic(
    'enter-scale',
    'motion',
    reducedScale('motion-scale-enter'),
    'Scale an entering element grows from; 1 under reduced motion.',
  ),
  semantic(
    'exit-scale',
    'motion',
    reducedScale('motion-scale-exit'),
    'Scale a leaving element shrinks to; 1 under reduced motion.',
  ),
  semantic(
    'swap-blur',
    'motion',
    `calc(${ref('motion-blur')} * ${ref('motion-reduce')})`,
    'Blur of a content swap; 0 under reduced motion.',
  ),
  semantic(
    'stagger',
    'motion',
    `calc(${ref('motion-stagger')} * ${ref('motion-scale')} * ${ref('motion-reduce')})`,
    'Delay between items entering in sequence; 0 under reduced motion. No stagger past ten items.',
  ),
  semantic('press-scale-control', 'motion', reducedScale('press-scale'), 'Pressed control; 1 under reduced motion.'),
  semantic('press-scale-wide', 'motion', reducedScale('press-scale', 0.5), 'Pressed wide or full-width control.'),
  semantic('press-scale-icon', 'motion', reducedScale('press-scale', 1.33), 'Pressed icon button.'),
  // Loops report that work goes on, so neither the motion scale nor reduced motion touches them: at 0 an indeterminate
  // bar would freeze and read as a value. Components choose a calmer loop under reduced motion.
  semantic('duration-spin', 'motion', '700ms', 'One turn of a spinner.'),
  semantic('duration-pulse', 'motion', '1600ms', 'One pass of a pulse or an indeterminate sweep.'),
  semantic('duration-blink', 'motion', '1100ms', 'One blink of a text caret.'),

  // Layers
  semantic('z-sticky', 'z-index', '1100', 'Sticky headers.'),
  semantic('z-overlay', 'z-index', '1200', 'Modal backdrops.'),
  semantic('z-modal', 'z-index', '1300', 'Dialogs and drawers.'),
  semantic('z-popover', 'z-index', '1400', 'Popovers, menus, selects.'),
  semantic('z-toast', 'z-index', '1500', 'Toasts.'),
  semantic('z-tooltip', 'z-index', '1600', 'Tooltips.'),
];

export const allTokens: TokenDefinition[] = [...foundationTokens, ...semanticTokens];
