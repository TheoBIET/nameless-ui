import { ref } from '../tokens/prefix.ts';
import type { ThemeDefinition } from '../tokens/types.ts';

const ink = ref('foreground');
const hard = (offset: number): string => `${offset}px ${offset}px 0 0 ${ink}`;
const mix = (a: string, percent: number, b: string): string => `color-mix(in oklab, ${a} ${percent}%, ${b})`;

/**
 * Raw, loud and square: cream paper, black ink, a vermilion primary, 2px borders and hard offset shadows. Dark mode
 * keeps the same logic inverted (cream ink and cream shadows on near-black).
 */
export const neoBrutalist: ThemeDefinition = {
  name: 'neo-brutalist',
  label: 'Neo Brutalist',
  description: 'Square corners, thick ink borders, hard offset shadows and a vermilion primary.',
  tokens: {
    background: 'light-dark(#fffbeb, #100f0d)',
    foreground: 'light-dark(#0a0a0a, #fffbeb)',
    primary: 'light-dark(#ff4d2e, #ff6b4a)',
    'primary-foreground': 'light-dark(#0a0a0a, #0a0a0a)',
    success: 'light-dark(#00a86b, #3ddc97)',
    'success-foreground': 'light-dark(#0a0a0a, #0a0a0a)',
    warning: 'light-dark(#ffc600, #ffd23f)',
    'warning-foreground': 'light-dark(#0a0a0a, #0a0a0a)',
    danger: 'light-dark(#e11d48, #ff5d7a)',
    'danger-foreground': 'light-dark(#ffffff, #0a0a0a)',
    info: 'light-dark(#2563eb, #5ea0ff)',
    'info-foreground': 'light-dark(#ffffff, #0a0a0a)',

    'font-family': '"Space Grotesk", "Archivo", "Helvetica Neue", Helvetica, Arial, system-ui, sans-serif',
    'font-family-display': '"Archivo Black", "Arial Black", "Helvetica Neue", Helvetica, Arial, system-ui, sans-serif',
    'font-family-mono': 'ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, "Courier New", monospace',
    'font-weight-heading': '800',
    'heading-letter-spacing': '-0.03em',
    'font-scale': '1.25',

    radius: '0px',
    'border-width': '2px',
    'shadow-color': '#000000',
    'shadow-strength': '1',
    'motion-duration': '90ms',
    'motion-easing': 'cubic-bezier(0.3, 0, 0, 1)',
    'focus-ring-width': '3px',
    'focus-ring-offset': '2px',

    // Ink is the only border colour; every border is a statement.
    border: ink,
    'border-strong': ink,
    'border-control': ink,
    'border-width-strong': 'calc(var(--nl-border-width) * 1.5)',
    'surface-raised': 'light-dark(#ffffff, #1b1916)',
    'primary-text': mix(ref('primary'), 35, ink),
    'success-text': mix(ref('success'), 40, ink),
    'warning-text': mix(ref('warning'), 30, ink),
    'danger-text': mix(ref('danger'), 70, ink),
    'info-text': mix(ref('info'), 75, ink),
    'focus-ring-color': 'light-dark(#2b50ff, #8fb0ff)',

    'radius-control': '0px',
    'radius-surface': '0px',
    'radius-full': '0px',

    // Hard offset shadows, no blur. The dark mode shadow is cream, so it stays visible on near-black.
    'shadow-xs': hard(2),
    'shadow-sm': hard(3),
    'shadow-md': hard(4),
    'shadow-lg': hard(6),
    'shadow-xl': hard(8),
    'shadow-control': hard(3),
    'shadow-popover': hard(5),
    'shadow-dialog': hard(8),

    'weight-medium': '600',
    'weight-semibold': '700',
    'duration-slow': 'calc(var(--nl-motion-duration) * 1.4 * var(--nl-motion-scale) * var(--nl-motion-reduce))',
  },
};
