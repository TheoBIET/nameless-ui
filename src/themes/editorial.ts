import { ref } from '../tokens/prefix.ts';
import type { ThemeDefinition } from '../tokens/types.ts';

const mix = (a: string, percent: number, b: string): string => `color-mix(in oklab, ${a} ${percent}%, ${b})`;

const shadow = (factor: number): string =>
  `color-mix(in srgb, ${ref('shadow-color')} calc(${ref('shadow-strength')} * ${factor * 100}%), transparent)`;

/** System/installed fonts only: no font file is ever downloaded. */
const SERIF_DISPLAY =
  '"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Charter, "Bitstream Charter", Georgia, serif';
const SERIF_TEXT =
  'Charter, "Bitstream Charter", "Iowan Old Style", "Sitka Text", Cambria, Georgia, "Times New Roman", serif';

/**
 * A printed page: warm paper and deep warm ink, oxblood accent, serif type, generous spacing, hairlines instead of
 * shadows and slow, calm motion.
 */
export const editorial: ThemeDefinition = {
  name: 'editorial',
  label: 'Editorial',
  description: 'Serif typography on warm paper, hairline borders, generous density and calm motion.',
  tokens: {
    background: 'light-dark(#f7f2e8, #1a1612)',
    foreground: 'light-dark(#2a2118, #efe6d6)',
    primary: 'light-dark(#8c2f2b, #e0a183)',
    'primary-foreground': 'light-dark(#fbf6ec, #1a1612)',
    success: 'light-dark(#3d6b3a, #9cc795)',
    'success-foreground': 'light-dark(#fbf6ec, #14200f)',
    warning: 'light-dark(#8a5a12, #e6b867)',
    'warning-foreground': 'light-dark(#fbf6ec, #2a1a04)',
    danger: 'light-dark(#a3302a, #ee9488)',
    'danger-foreground': 'light-dark(#fbf6ec, #2e0c09)',
    info: 'light-dark(#2f5d7c, #8fbbd8)',
    'info-foreground': 'light-dark(#fbf6ec, #0d1f2c)',
    'shadow-color': '#1a1208',

    'font-family': SERIF_TEXT,
    'font-family-display': SERIF_DISPLAY,
    'font-size': '0.9375rem',
    'font-scale': '1.28',
    'line-height': '1.65',
    'font-weight-heading': '500',
    'heading-letter-spacing': '-0.01em',

    density: '1.1',
    radius: '0.1875rem',
    'border-width': '1px',
    'shadow-strength': '0.06',
    'motion-duration': '260ms',
    'motion-easing': 'cubic-bezier(0.25, 0.1, 0.25, 1)',
    'focus-ring-width': '2px',
    'focus-ring-offset': '3px',

    // Hairlines: lighter than the default, still 3:1 where a control must be identifiable.
    border: mix(ref('foreground'), 16, ref('background')),
    'border-strong': mix(ref('foreground'), 30, ref('background')),
    'border-control': mix(ref('foreground'), 52, ref('background')),
    'surface-subtle': mix(ref('foreground'), 3.5, ref('background')),
    'text-subtle': mix(ref('foreground'), 68, ref('background')),
    'surface-raised': 'light-dark(#fcf9f2, #221d18)',

    'leading-tight': '1.15',
    'leading-relaxed': '1.8',
    'weight-medium': '500',
    'weight-semibold': '600',

    'shadow-xs': 'none',
    'shadow-sm': `0 1px 2px ${shadow(1)}`,
    'shadow-md': `0 2px 6px -2px ${shadow(1)}`,
    'shadow-lg': `0 8px 24px -8px ${shadow(1.8)}`,
    'shadow-xl': `0 16px 40px -12px ${shadow(2.5)}`,
    'ease-out': 'cubic-bezier(0.22, 1, 0.36, 1)',
  },
};
