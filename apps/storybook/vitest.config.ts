import { fileURLToPath } from 'node:url';

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

import { createViteConfig } from './vite.config.ts';

const configDir = fileURLToPath(new URL('./.storybook', import.meta.url));

// Stories run as browser tests in headless Chromium. Run with `pnpm test` (or `pnpm test:stories` at the root).
export default defineConfig({
  ...createViteConfig(),
  test: {
    passWithNoTests: true,
    projects: [
      {
        extends: true,
        plugins: [storybookTest({ configDir })],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
