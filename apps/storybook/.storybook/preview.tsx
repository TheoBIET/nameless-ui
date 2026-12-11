import '@theobiet/nameless-ui/styles.css';
import '@theobiet/nameless-ui/themes/neutral.css';
import '@theobiet/nameless-ui/themes/neo-brutalist.css';
import '@theobiet/nameless-ui/themes/editorial.css';
import type { Decorator, Preview } from '@storybook/react-vite';
import { IconProvider, type IconVariant } from '@theobiet/nameless-ui/icons';
import type { CSSProperties } from 'react';

const densities = { compact: '0.85', default: '1', comfortable: '1.15' } as const;

/**
 * Wraps every story in a themed scope. `data-nl-theme` / `data-nl-mode` / `--nl-density` come from the toolbar.
 * The `iconStyle` global feeds an `IconProvider`, so every icon in a story follows the toolbar.
 */
const withNamelessScope: Decorator = (Story, context) => {
  const { theme, mode, density, iconStyle } = context.globals as Record<string, string>;
  const style = {
    '--nl-density': densities[density as keyof typeof densities] ?? '1',
    background: 'var(--nl-background)',
    color: 'var(--nl-text)',
    minHeight: context.viewMode === 'docs' ? undefined : '100vh',
    padding: 'var(--nl-space-4)',
    boxSizing: 'border-box',
  } as CSSProperties;
  return (
    <IconProvider variant={iconStyle as IconVariant}>
      <div data-nl-theme={theme} data-nl-mode={mode} style={style}>
        <Story />
      </div>
    </IconProvider>
  );
};

const preview: Preview = {
  decorators: [withNamelessScope],
  initialGlobals: { theme: 'neutral', mode: 'light', density: 'default', iconStyle: 'regular' },
  globalTypes: {
    theme: {
      description: 'Nameless UI theme',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        dynamicTitle: true,
        items: [
          { value: 'neutral', title: 'Neutral' },
          { value: 'neo-brutalist', title: 'Neo-brutalist' },
          { value: 'editorial', title: 'Editorial' },
        ],
      },
    },
    mode: {
      description: 'Colour mode',
      toolbar: {
        title: 'Mode',
        icon: 'circlehollow',
        dynamicTitle: true,
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
          { value: 'system', title: 'System', icon: 'browser' },
        ],
      },
    },
    density: {
      description: 'Spacing density (--nl-density)',
      toolbar: {
        title: 'Density',
        icon: 'component',
        dynamicTitle: true,
        items: [
          { value: 'compact', title: 'Compact (0.85)' },
          { value: 'default', title: 'Default (1)' },
          { value: 'comfortable', title: 'Comfortable (1.15)' },
        ],
      },
    },
    iconStyle: {
      description: 'Icon style, applied through IconProvider',
      toolbar: {
        title: 'Icons',
        icon: 'star',
        dynamicTitle: true,
        items: ['thin', 'light', 'regular', 'bold', 'fill', 'duotone'].map((value) => ({
          value,
          title: value,
        })),
      },
    },
  },
  parameters: {
    layout: 'fullscreen',
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
    // Violations fail the story tests (Vitest addon), not just show up in the panel.
    a11y: { test: 'error' },
    // The decorator paints the theme background; neutralise Storybook's own.
    backgrounds: { disabled: true },
  },
};

export default preview;
