// Type-checks every `meta.examples[].code` snippet against the current sources: each snippet is wrapped in a
// generated `.tsx` module (outside `src/`, so it never ships) and the whole set is compiled with `tsc`.
import { execFile } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, relative } from 'node:path';
import { promisify } from 'node:util';

import type { DiscoveredComponent } from './discover.ts';
import { REGISTRY_ROOT, SRC, readText } from './discover.ts';
import { exportedValueNames, toPosix } from './source.ts';

/**
 * Where the generated modules go: ignored by git, outside the published `src/` and `dist/`. It must stay inside the
 * repository so `react`, `@getnothing/icons` and the shared tsconfig resolve from `node_modules`.
 */
export const EXAMPLES_DIR = join(REGISTRY_ROOT, 'dist', 'examples');

/** The package snippets import from implicitly (see `ExampleMeta.code`). */
const UI_PACKAGE = '@getnothing/ui';

export interface ExampleSource {
  /** Component slug, used in problem messages and file names. */
  slug: string;
  title: string;
  code: string;
}

export interface ExampleModule {
  fileName: string;
  content: string;
  /** For each line of `content` (0-based), the 1-based line of the snippet it comes from, or 0 for wrapper lines. */
  lineMap: number[];
}

const IDENTIFIER = /[A-Za-z_$][\w$]*/g;

function fileSlug(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'example'
  );
}

/** Names bound by the snippet's own import declarations. */
function importedNames(imports: string): Set<string> {
  const names = new Set<string>();
  for (const [, clause = ''] of imports.matchAll(/import\s+(?:type\s+)?([^'";]*?)\s+from\s+['"][^'"]+['"]/g)) {
    for (const part of clause.replace(/[{}]/g, ',').split(',')) {
      const name = part
        .trim()
        .replace(/^type\s+/, '')
        .split(/\s+as\s+/)
        .at(-1)
        ?.replace(/^\*\s*/, '')
        .trim();
      if (name) names.add(name);
    }
  }
  return names;
}

interface SnippetLine {
  text: string;
  /** 1-based line number in the snippet. */
  number: number;
}

const IMPORT_END = /from\s+['"][^'"]+['"]\s*;?\s*$|^import\s+['"][^'"]+['"]\s*;?\s*$/;

/** Splits a snippet into its leading imports (possibly multi-line, between blank lines) and the rest. */
function splitImports(lines: SnippetLine[]): { imports: SnippetLine[]; body: SnippetLine[] } {
  const imports: SnippetLine[] = [];
  let inImport = false;
  let cursor = 0;
  for (const line of lines) {
    if (!inImport && line.text.trim() !== '' && !/^import\b/.test(line.text)) break;
    cursor++;
    if (!inImport && line.text.trim() === '') continue;
    imports.push(line);
    inImport = !IMPORT_END.test(line.text);
  }
  return { imports, body: lines.slice(cursor) };
}

/**
 * Wraps a snippet in a module that compiles on its own:
 * - its leading `import` declarations go to the top of the module;
 * - every `@getnothing/ui` export it mentions and does not import is imported (the documented convention);
 * - the lines before its first top-level JSX line are statements of a component body (hooks, derived values);
 * - the JSX that follows is returned inside a fragment, so sibling elements are allowed.
 * Anything else the snippet uses (icons, React hooks, its own state) must be imported or declared by the snippet.
 * Snippet lines are copied unchanged, so a diagnostic column is also the snippet column.
 */
export function wrapExample(example: ExampleSource, uiExports: ReadonlySet<string>, index = 0): ExampleModule {
  const lines = example.code
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((text, i) => ({ text, number: i + 1 }));
  const { imports, body } = splitImports(lines);
  const jsxAt = body.findIndex((line) => line.text.startsWith('<'));
  const statements = jsxAt === -1 ? body : body.slice(0, jsxAt);
  const jsx = jsxAt === -1 ? [] : body.slice(jsxAt);

  const own = importedNames(imports.map((line) => line.text).join('\n'));
  const mentioned = new Set(body.flatMap((line) => line.text.match(IDENTIFIER) ?? []));
  const implicit = [...mentioned].filter((name) => uiExports.has(name) && !own.has(name)).sort();

  const content: string[] = [];
  const lineMap: number[] = [];
  const push = (text: string, from = 0): void => {
    content.push(text);
    lineMap.push(from);
  };
  const copy = (snippetLines: SnippetLine[]): void => {
    for (const line of snippetLines) push(line.text, line.number);
  };
  push(`// Generated from the "${example.title}" example of ${example.slug}.meta.ts: do not edit.`);
  copy(imports);
  if (implicit.length > 0) push(`import { ${implicit.join(', ')} } from '${UI_PACKAGE}';`);
  push('');
  push('export function Example() {');
  copy(statements);
  if (jsx.length > 0) {
    push('  return (');
    push('    <>');
    copy(jsx);
    push('    </>');
    push('  );');
  } else {
    push('  return null;');
  }
  push('}');
  push('');

  const number = String(index + 1).padStart(2, '0');
  return {
    fileName: `${example.slug}.${number}-${fileSlug(example.title)}.tsx`,
    content: content.join('\n'),
    lineMap,
  };
}

/** Value names exported by the package entry (`src/index.ts`): what a snippet may use without importing. */
export async function uiExportNames(): Promise<Set<string>> {
  return exportedValueNames(await readText(join(SRC, 'index.ts')), () => undefined);
}

/** Every example of the components whose metadata loaded (the others are reported by the validation). */
export function documentedExamples(components: DiscoveredComponent[]): ExampleSource[] {
  return components.flatMap(({ meta }) =>
    (meta?.examples ?? []).map((example) => ({ slug: meta?.slug ?? '', title: example.title, code: example.code })),
  );
}

function tsconfig(dir: string): string {
  const source = (path: string): string => toPosix(relative(dir, join(SRC, path)));
  return `${JSON.stringify(
    {
      extends: '@getnothing/typescript/react.json',
      compilerOptions: {
        types: [],
        paths: {
          [UI_PACKAGE]: [source('index.ts')],
          [`${UI_PACKAGE}/primitives`]: [source('primitives/index.ts')],
        },
      },
      include: ['*.tsx'],
    },
    null,
    2,
  )}\n`;
}

const DIAGNOSTIC = /^(?<file>.+?)\((?<row>\d+),(?<column>\d+)\): (?<message>error TS\d+: .*)$/;

/** Turns `tsc --pretty false` output into problems, pointing at the snippet lines rather than the wrapper. */
export function readDiagnostics(
  output: string,
  modules: ReadonlyMap<string, { example: ExampleSource; module: ExampleModule }>,
): string[] {
  const problems: string[] = [];
  for (const line of output.split('\n')) {
    const groups = DIAGNOSTIC.exec(line)?.groups;
    if (!groups) {
      // A message spread over several lines continues on indented lines.
      const previous = problems.pop();
      if (previous !== undefined) problems.push(/^\s+\S/.test(line) ? `${previous} ${line.trim()}` : previous);
      continue;
    }
    const { file = '', row = '0', column = '0', message = '' } = groups;
    const entry = modules.get(toPosix(file).split('/').at(-1) ?? '');
    if (!entry) {
      problems.push(`examples: ${file}(${row},${column}): ${message}`);
      continue;
    }
    const snippetLine = entry.module.lineMap[Number(row) - 1] ?? 0;
    const where = snippetLine > 0 ? `line ${snippetLine}, column ${column}` : 'generated wrapper';
    problems.push(`${entry.example.slug}: example "${entry.example.title}" does not compile (${where}): ${message}`);
  }
  return problems;
}

/**
 * Writes one module per example into `dir` and compiles them with the workspace `tsc`.
 * Returns one problem per diagnostic (empty when every snippet compiles).
 */
export async function checkExamples(
  examples: ExampleSource[],
  options: { dir?: string; uiExports?: ReadonlySet<string> } = {},
): Promise<string[]> {
  const dir = options.dir ?? EXAMPLES_DIR;
  const uiExports = options.uiExports ?? (await uiExportNames());
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });

  const modules = new Map<string, { example: ExampleSource; module: ExampleModule }>();
  const counts = new Map<string, number>();
  for (const example of examples) {
    const index = counts.get(example.slug) ?? 0;
    counts.set(example.slug, index + 1);
    const module = wrapExample(example, uiExports, index);
    modules.set(module.fileName, { example, module });
    await writeFile(join(dir, module.fileName), module.content);
  }
  if (modules.size === 0) return [];
  await writeFile(join(dir, 'tsconfig.json'), tsconfig(dir));

  const tsc = join(createRequire(import.meta.url).resolve('typescript/package.json'), '..', 'bin', 'tsc');
  try {
    await promisify(execFile)(process.execPath, [tsc, '-p', join(dir, 'tsconfig.json'), '--pretty', 'false'], {
      cwd: dir,
      maxBuffer: 16 * 1024 * 1024,
    });
    return [];
  } catch (error) {
    // execFile rejects with the process output attached when tsc exits with a non-zero code.
    const output = (key: 'stdout' | 'stderr'): string =>
      error instanceof Error && key in error ? String(Reflect.get(error, key)) : '';
    const text = `${output('stdout')}\n${output('stderr')}`.trim();
    const problems = readDiagnostics(text, modules);
    return problems.length > 0 ? problems : [`examples: tsc failed: ${text || String(error)}`];
  }
}
