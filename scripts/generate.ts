// Generates every derived file of the runtime package from its TypeScript sources:
// tokens.css, tokens.json, chart-defaults.ts, themes/<name>.css|json, tailwind.css and the aggregated styles.css.
// Run with --check to fail when a committed file is out of date (used in CI).
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { themes } from '../src/themes/index.ts';
import { chartTokens, DEFAULT_CHART_HUE, themeWithChartTokens, tokenValues } from '../src/tokens/chart.ts';
import { allTokens } from '../src/tokens/definitions.ts';
import {
  HEADER,
  LAYER_ORDER,
  renderTailwindCss,
  renderThemeCss,
  renderTokensCss,
  renderTokensJson,
} from '../src/tokens/render.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const check = process.argv.includes('--check');

async function componentStylesheets(): Promise<string[]> {
  const dir = join(src, 'components');
  const entries = await readdir(dir, { recursive: true, withFileTypes: true }).catch(() => []);
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.css'))
    .map((entry) => relative(src, join(entry.parentPath, entry.name)))
    .sort();
}

function renderStylesCss(components: string[]): string {
  const imports = ['tokens/tokens.css', 'styles/base.css', ...components].map((path) => `@import './${path}';`);
  return `${HEADER}\n${LAYER_ORDER}\n\n${imports.join('\n')}\n`;
}

const json = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`;

// Chart colours are computed here, from the accent and the surfaces (ADR-022 §3). The defaults are recomputed rather
// than read back from chart-defaults.ts, so one run is enough after the accent or a surface changes.
const chartDefaults = chartTokens(tokenValues(allTokens), DEFAULT_CHART_HUE);
const tokens = allTokens.map((token) => {
  const value = chartDefaults[token.name];
  return value === undefined ? token : { ...token, value };
});

function renderChartDefaults(): string {
  const entries = Object.entries(chartDefaults).map(([name, value]) => `  '${name}': '${value}',`);
  return `${HEADER}
// The chart tokens of the defaults (Neutral): chartPalette() over --nt-primary and the default surfaces.
export const CHART_DEFAULTS: Readonly<Record<string, string>> = {
${entries.join('\n')}
};
`;
}

const files = new Map<string, string>([
  ['tokens/tokens.css', renderTokensCss(tokens)],
  ['tokens/tokens.json', json(renderTokensJson(tokens))],
  ['tokens/chart-defaults.ts', renderChartDefaults()],
  ['tailwind.css', renderTailwindCss(tokens)],
  ['styles.css', renderStylesCss(await componentStylesheets())],
]);
for (const theme of themes.map((theme) => themeWithChartTokens(theme, tokens))) {
  files.set(`themes/${theme.name}.css`, renderThemeCss(theme, tokens));
  files.set(`themes/${theme.name}.json`, json(theme));
}

let stale = 0;
for (const [path, content] of files) {
  const target = join(src, path);
  const current = await readFile(target, 'utf8').catch(() => '');
  if (current === content) continue;
  if (check) {
    console.error(`generate: ${path} is out of date — run \`pnpm generate\``);
    stale++;
  } else {
    await writeFile(target, content);
    console.log(`generate: wrote ${path}`);
  }
}
if (stale > 0) process.exit(1);
