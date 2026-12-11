// Measures what a consumer pays for each published entry point of the built package (dist/): one bundle per public
// component, as `import { Button } from '@getnothing/ui'` would tree-shake it, one per JS entry and one per CSS file.
// Sizes are minified, then gzip and brotli compressed. react and react-dom are peers, so they are left out;
// @floating-ui/dom is a runtime dependency, so it counts.
//
//   node scripts/size.ts            write dist/size.json and print the table (run by `build`)
//   node scripts/size.ts --readme   also rewrite the size table in README.md
//
// Budgets live in size-budget.json and are enforced by scripts/size.test.ts.
import { execFileSync } from 'node:child_process';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

import { build, version as esbuildVersion } from 'esbuild';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const PACKAGE = '@getnothing/ui';

export interface Size {
  /** Minified bytes. */
  min: number;
  /** Minified, then gzip level 9. Budgets are set on this one. */
  gzip: number;
  /** Minified, then brotli quality 11. */
  brotli: number;
}

export interface ComponentSize {
  /** The import a consumer writes. */
  import: string;
  /** JavaScript kept by tree-shaking that import. */
  js: Size;
  /** The component's stylesheet. It ships inside styles.css: shown for its share, not importable on its own yet. */
  css: Size | null;
  /** Source folders under dist/ the bundle kept code from, e.g. `components/button`, `primitives/slot`. */
  modules: string[];
  /** npm packages the bundle kept code from. */
  packages: string[];
}

export interface SizeReport {
  version: string;
  method: string;
  /** Keyed by component slug (folder under src/components). */
  components: Record<string, ComponentSize>;
  /** Whole JavaScript entry points, every export kept, keyed by import path. */
  entries: Record<string, Size>;
  /** CSS files, their `@import`s inlined, keyed by import path. */
  css: Record<string, Size>;
}

export const METHOD =
  `esbuild ${esbuildVersion}: bundled from dist/, minified ESM for the browser, react and react-dom external; ` +
  'gzip level 9, brotli quality 11';

export function compress(code: string | Uint8Array): Size {
  const bytes = typeof code === 'string' ? Buffer.from(code) : code;
  return {
    min: bytes.byteLength,
    gzip: gzipSync(bytes, { level: 9 }).byteLength,
    brotli: brotliCompressSync(bytes, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).byteLength,
  };
}

export interface Bundle {
  size: Size;
  /** Files under dist/, relative to it, that kept at least one byte in the output. */
  files: string[];
  packages: string[];
}

const PACKAGE_PATH = /node_modules\/(?:\.pnpm\/[^/]+\/node_modules\/)?((?:@[^/]+\/)?[^/]+)\//;

/** Bundles `code` as a consumer of the package would, resolving `@getnothing/ui` to dist/ through its exports. */
export async function bundle(code: string): Promise<Bundle> {
  const result = await build({
    stdin: { contents: code, resolveDir: root, loader: 'js', sourcefile: 'entry.js' },
    bundle: true,
    minify: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2023',
    external: ['react', 'react/*', 'react-dom', 'react-dom/*'],
    define: { 'process.env.NODE_ENV': '"production"' },
    legalComments: 'none',
    metafile: true,
    write: false,
    logLevel: 'silent',
  });
  const [output] = result.outputFiles;
  if (output === undefined) throw new Error('size: esbuild produced no output');
  const kept = Object.values(result.metafile.outputs).flatMap((meta) =>
    Object.entries(meta.inputs)
      .filter(([, input]) => input.bytesInOutput > 0)
      .map(([path]) => path.split(sep).join('/')),
  );
  const files = new Set<string>();
  const packages = new Set<string>();
  for (const path of kept) {
    const name = PACKAGE_PATH.exec(path)?.[1];
    if (name !== undefined) packages.add(name);
    else if (path.startsWith('dist/')) files.add(path.slice('dist/'.length));
  }
  return { size: compress(output.contents), files: [...files].sort(), packages: [...packages].sort() };
}

/** Bundles one CSS file with its `@import`s inlined. */
export async function bundleCss(file: string): Promise<Size> {
  const result = await build({
    entryPoints: [file],
    bundle: true,
    minify: true,
    write: false,
    outdir: 'out',
    logLevel: 'silent',
  });
  const css = result.outputFiles.find((output) => output.path.endsWith('.css'));
  if (css === undefined) throw new Error(`size: no CSS output for ${file}`);
  return compress(css.contents);
}

/** Each public component's value exports from the root entry, read from src/index.ts. */
export async function componentExports(): Promise<Map<string, string[]>> {
  const index = await readFile(join(root, 'src/index.ts'), 'utf8');
  const exports = new Map<string, string[]>();
  for (const [, list = '', slug = ''] of index.matchAll(
    /^export \{([^}]+)\} from '\.\/components\/([^/]+)\/index\.ts';$/gm,
  )) {
    const names = list
      .split(',')
      .map((name) => name.trim())
      .filter((name) => name !== '' && !name.startsWith('type '));
    exports.set(slug, [...(exports.get(slug) ?? []), ...names]);
  }
  return exports;
}

/** Folders a bundle kept code from: `components/button`, `primitives/slot`, `utils`. */
export function modulesOf(files: string[]): string[] {
  const folders = files.map((file) => {
    const [kind = '', name] = file.split('/');
    return kind === 'components' || kind === 'primitives' ? `${kind}/${name}` : kind.replace(/\.js$/, '');
  });
  return [...new Set(folders)].sort();
}

async function cssFiles(): Promise<string[]> {
  const themes = (await readdir(join(dist, 'themes')))
    .filter((file) => file.endsWith('.css'))
    .map((file) => `themes/${file}`);
  return ['styles.css', 'tailwind.css', 'tokens.css', ...themes.sort()];
}

// `./tokens.css` is exported from dist/tokens/tokens.css; the others sit at the same path under dist/.
const cssPath = (file: string): string => join(dist, file === 'tokens.css' ? 'tokens/tokens.css' : file);

export async function measure(): Promise<SizeReport> {
  const pkg: unknown = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
  const version = typeof pkg === 'object' && pkg !== null && 'version' in pkg ? String(pkg.version) : '0.0.0';
  const components: Record<string, ComponentSize> = {};
  for (const [slug, names] of await componentExports()) {
    const result = await bundle(`export { ${names.join(', ')} } from '${PACKAGE}';`);
    const stylesheet = join(dist, 'components', slug, `${slug}.css`);
    const css = await readFile(stylesheet).then(
      () => bundleCss(stylesheet),
      () => null,
    );
    components[slug] = {
      import: `import { ${names.join(', ')} } from '${PACKAGE}';`,
      js: result.size,
      css,
      modules: modulesOf(result.files),
      packages: result.packages,
    };
  }
  const entries: Record<string, Size> = {};
  for (const entry of [PACKAGE, `${PACKAGE}/primitives`, `${PACKAGE}/tokens`]) {
    entries[entry] = (await bundle(`export * from '${entry}';`)).size;
  }
  const css: Record<string, Size> = {};
  for (const file of await cssFiles()) css[`${PACKAGE}/${file}`] = await bundleCss(cssPath(file));
  return { version, method: METHOD, components, entries, css };
}

const kB = (bytes: number): string => `${(bytes / 1000).toFixed(1)} kB`;

/** The Markdown table published in README.md between the size markers. */
export function renderMarkdown(report: SizeReport): string {
  const row = (cells: string[]): string => `| ${cells.join(' | ')} |`;
  const lines = [
    row(['Import', 'JS (min + gzip)', 'CSS (min + gzip)']),
    row(['---', '--:', '--:']),
    ...Object.entries(report.components)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([slug, size]) =>
        row([
          `[${slug}](https://ui.getnothing.dev/components/${slug}/)`,
          kB(size.js.gzip),
          size.css ? kB(size.css.gzip) : '—',
        ]),
      ),
    ...Object.entries(report.entries).map(([entry, size]) => row([`\`${entry}\` (every export)`, kB(size.gzip), '—'])),
    ...Object.entries(report.css).map(([entry, size]) => row([`\`${entry}\``, '—', kB(size.gzip)])),
  ];
  return lines.join('\n');
}

export const README_START = '<!-- size:start — generated by `pnpm --filter @getnothing/ui size --readme` -->';
export const README_END = '<!-- size:end -->';

/** A Markdown table as trimmed cells, so column padding from the formatter does not count. */
export function tableCells(markdown: string): string[][] {
  return markdown
    .trim()
    .split('\n')
    .map((line) =>
      line
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((cell) => cell.trim().replace(/^(:?)-+(:?)$/, '$1-$2')),
    );
}

/**
 * How far a published size may drift from the measured one before the README counts as stale: 5 %, or 0.1 kB for
 * small entries. CI builds ui against every sibling repository's main, so a few bytes move without any change here;
 * the budgets, not this table, are the gate on growth.
 */
export const README_TOLERANCE = { ratio: 0.05, bytes: 100 };

const KB_CELL = /^(\d+(?:\.\d+)?) kB$/;

/**
 * The cells of the published table that no longer describe the measured one, as `row: published ≠ measured`. Rows,
 * labels and dashes must match exactly; sizes within README_TOLERANCE of each other match.
 */
export function staleCells(published: string[][], measured: string[][]): string[] {
  const stale: string[] = [];
  const rows = Math.max(published.length, measured.length);
  for (let r = 0; r < rows; r++) {
    const label = measured[r]?.[0] ?? published[r]?.[0] ?? `row ${r}`;
    const cells = Math.max(published[r]?.length ?? 0, measured[r]?.length ?? 0);
    for (let c = 0; c < cells; c++) {
      const was = published[r]?.[c];
      const is = measured[r]?.[c];
      if (was === is) continue;
      const before = was === undefined ? null : KB_CELL.exec(was);
      const after = is === undefined ? null : KB_CELL.exec(is);
      if (before && after) {
        const drift = Math.abs(Number(before[1]) - Number(after[1])) * 1000;
        const allowed = Math.max(README_TOLERANCE.bytes, Number(after[1]) * 1000 * README_TOLERANCE.ratio);
        if (drift <= allowed + 1e-6) continue;
      }
      stale.push(`${label}: ${was ?? '(missing)'} ≠ ${is ?? '(missing)'}`);
    }
  }
  return stale;
}

/** README.md with its size table replaced by the one for `report`. */
export function withReadmeTable(readme: string, report: SizeReport): string {
  const start = readme.indexOf(README_START);
  const end = readme.indexOf(README_END);
  if (start === -1 || end < start) throw new Error(`size: README.md has no ${README_START} … ${README_END} block`);
  return `${readme.slice(0, start + README_START.length)}\n\n${renderMarkdown(report)}\n\n${readme.slice(end)}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const report = await measure();
  await writeFile(join(dist, 'size.json'), `${JSON.stringify(report, null, 2)}\n`);
  console.log(renderMarkdown(report));
  console.log(`size: wrote ${relative(root, join(dist, 'size.json'))} (${METHOD})`);
  if (process.argv.includes('--readme')) {
    const path = join(root, 'README.md');
    await writeFile(path, withReadmeTable(await readFile(path, 'utf8'), report));
    execFileSync(join(root, 'node_modules/.bin/oxfmt'), [path], { stdio: 'inherit' });
    console.log('size: rewrote the size table in README.md');
  }
}
