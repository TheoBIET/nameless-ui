import { ref } from '../tokens/prefix.ts';
import type { ThemeDefinition } from '../tokens/types.ts';

const mix = (a: string, percent: number, b: string): string => `color-mix(in oklab, ${a} ${percent}%, ${b})`;

/**
 * Recursive (SIL OFL 1.1) is loaded by the site itself through Fontsource; the library never downloads a font. Without
 * it, every stack falls back to the platform's own sans and mono.
 */
const RECURSIVE_SANS =
  '"Recursive Variable", Recursive, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const RECURSIVE_MONO =
  '"Recursive Variable", Recursive, ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';

/**
 * The official site's theme ("Primer", see docs/DESIGN.md): a cool primer-grey canvas that lets other themes read
 * true, graphite ink, and one non-photo-blue accent (deep cyanotype in light mode, the pale designer's blue in dark).
 * Depth comes from tone rather than shadow; one variable family, Recursive, carries text, display and code.
 */
export const site: ThemeDefinition = {
  name: 'site',
  label: 'Site',
  description: 'The official site: primer grey, graphite ink, a non-photo-blue accent and the Recursive type family.',
  tokens: {
    background: 'light-dark(#e9ebea, #1b1d1f)',
    foreground: 'light-dark(#15181b, #e6e8e7)',
    primary: 'light-dark(#0e5a85, #8ccfe8)',
    'primary-foreground': 'light-dark(#f3f8fb, #0b2532)',
    success: 'light-dark(#2d6a3e, #8dcf9c)',
    'success-foreground': 'light-dark(#f2f8f3, #0d2414)',
    warning: 'light-dark(#87570a, #e6be6a)',
    'warning-foreground': 'light-dark(#fbf6ec, #2b1d03)',
    danger: 'light-dark(#b02a22, #f09a8f)',
    'danger-foreground': 'light-dark(#fdf3f2, #3a0d09)',
    info: 'light-dark(#3d5a80, #a9c1e3)',
    'info-foreground': 'light-dark(#f3f6fa, #101c2c)',
    'shadow-color': '#0d1013',

    'font-family': RECURSIVE_SANS,
    'font-family-display': RECURSIVE_SANS,
    'font-family-mono': RECURSIVE_MONO,
    'font-size': '1rem',
    'font-scale': '1.25',
    'line-height': '1.6',
    'font-weight-heading': '700',
    'heading-letter-spacing': '-0.025em',

    'control-height': '2.5rem',
    radius: '0.375rem',
    'border-width': '1px',
    'shadow-strength': '0.08',
    'motion-duration': '180ms',
    'motion-easing': 'cubic-bezier(0.2, 0, 0, 1)',
    'focus-ring-width': '2px',
    'focus-ring-offset': '2px',

    // Tone, not shadow, separates layers: sheets are lighter than the primer in light mode, lifted in dark mode.
    'surface-raised': 'light-dark(#f7f8f7, #25282b)',
    'surface-subtle': mix(ref('foreground'), 4, ref('background')),
    border: mix(ref('foreground'), 14, ref('background')),
    'border-strong': mix(ref('foreground'), 26, ref('background')),
    'border-control': mix(ref('foreground'), 48, ref('background')),
    'text-muted': mix(ref('foreground'), 74, ref('background')),
    'text-subtle': mix(ref('foreground'), 64, ref('background')),

    'weight-medium': '500',
    'weight-semibold': '620',
    'leading-tight': '1.1',
    'leading-relaxed': '1.7',
  },
  // Recursive draws code from the same file through its MONO axis; system monospace fallbacks ignore the setting.
  css: `
[data-nl-theme='site'] :where(code, kbd, pre, samp) {
  font-variation-settings: 'MONO' 1;
}
`,
};
