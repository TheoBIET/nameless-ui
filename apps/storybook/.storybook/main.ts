import type { StorybookConfig } from '@storybook/react-vite';
import { mergeConfig } from 'vite';

import { createViteConfig } from '../vite.config.ts';

const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../../../packages/nameless-ui/src/**/*.stories.tsx', '../src/**/*.mdx', '../src/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  viteFinal: (viteConfig) => mergeConfig(viteConfig, createViteConfig()),
};

export default config;
