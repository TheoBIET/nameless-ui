// Reads the runtime package sources: imports, exports and exported props declarations, with regexes over our own
// strictly formatted code (oxfmt), no TypeScript compiler API (see the props drift note in docs of props.ts).
import { dirname, posix, relative, resolve, sep } from 'node:path';

export const IMPORT_PATTERN = /(?:import|export)\s+(?:type\s+)?(?:[^'";]*?\s+from\s+)?['"]([^'"]+)['"]/g;

/** Specifiers of every static import / re-export of a source file (comments stripped first). */
export function importSpecifiers(source: string): string[] {
  const code = stripComments(source);
  return [...code.matchAll(IMPORT_PATTERN)].map((match) => match[1] as string);
}

export function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
}

/** `@scope/pkg/sub` → `@scope/pkg`, `pkg/sub` → `pkg`. */
export function packageName(specifier: string): string {
  const parts = specifier.split('/');
  return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : (parts[0] as string);
}

/** Packages every consumer already has: they are peer dependencies, not registry dependencies. */
export const PEER_PACKAGES = new Set(['react', 'react-dom']);

export type ResolvedImport = { kind: 'file'; path: string } | { kind: 'package'; name: string } | { kind: 'ignored' };

/** Resolves an import found in `fromFile` (absolute) to a file path or an npm package. */
export function resolveImport(fromFile: string, specifier: string): ResolvedImport {
  if (specifier.startsWith('.')) return { kind: 'file', path: resolve(dirname(fromFile), specifier) };
  if (specifier.startsWith('node:')) return { kind: 'ignored' };
  const name = packageName(specifier);
  if (PEER_PACKAGES.has(name)) return { kind: 'ignored' };
  return { kind: 'package', name };
}

export function toPosix(path: string): string {
  return path.split(sep).join(posix.sep);
}

export function relativeTo(root: string, path: string): string {
  return toPosix(relative(root, path));
}

/** Names exported as values by an `index.ts` (types are excluded). `export *` is followed by `readSibling`. */
export function exportedValueNames(
  source: string,
  readSibling: (specifier: string) => string | undefined,
): Set<string> {
  const code = stripComments(source);
  const names = new Set<string>();
  for (const match of code.matchAll(/export\s+(?!type\b)\{([^}]*)\}/g)) {
    for (const entry of (match[1] as string).split(',')) {
      const item = entry.trim();
      if (!item || item.startsWith('type ')) continue;
      names.add(item.split(/\s+as\s+/).at(-1) as string);
    }
  }
  for (const match of code.matchAll(
    /export\s+(?:declare\s+)?(?:async\s+)?(?:function\*?|const|let|var|class)\s+([A-Za-z_$][\w$]*)/g,
  )) {
    names.add(match[1] as string);
  }
  for (const match of code.matchAll(/export\s+\*\s+from\s+['"]([^'"]+)['"]/g)) {
    const inner = readSibling(match[1] as string);
    if (inner !== undefined) for (const name of exportedValueNames(inner, () => undefined)) names.add(name);
  }
  return names;
}

/** Body of the brace block that opens at `open` (index of `{`), without the outer braces. */
function blockAt(code: string, open: number): string {
  let depth = 0;
  for (let i = open; i < code.length; i++) {
    const char = code[i];
    if (char === '{') depth++;
    else if (char === '}' && --depth === 0) return code.slice(open + 1, i);
  }
  return code.slice(open + 1);
}

/** Top-level member names of an object type body (nested braces, generics and strings are skipped). */
function memberNames(body: string): string[] {
  const names: string[] = [];
  let depth = 0;
  let start = 0;
  const flush = (end: number): void => {
    const member = body.slice(start, end).trim();
    const match = /^(?:readonly\s+)?(?:'([^']+)'|"([^"]+)"|([A-Za-z_$][\w$-]*))\??\s*[:(<]/.exec(member);
    const name = match?.[1] ?? match?.[2] ?? match?.[3];
    if (name) names.push(name);
  };
  for (let i = 0; i < body.length; i++) {
    const char = body[i];
    if ('{([<'.includes(char as string)) depth++;
    else if ('})]>'.includes(char as string) && !(char === '>' && body[i - 1] === '=')) depth--;
    else if ((char === ';' || char === ',' || char === '\n') && depth === 0) {
      flush(i);
      start = i + 1;
    }
  }
  flush(body.length);
  return names;
}

/**
 * Reads the module an import specifier points to, relative to the file being parsed. Returns its source and a reader
 * bound to that module, so declarations can be followed across files.
 */
export type ModuleReader = (specifier: string) => { content: string; read: ModuleReader } | undefined;

/** Where `name` is imported from in `code` (`import { A, type B as C } from '…'`): the module and its exported name. */
function importedFrom(code: string, name: string): { specifier: string; imported: string } | undefined {
  for (const match of code.matchAll(/import\s+(?:type\s+)?\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/g)) {
    for (const entry of (match[1] as string).split(',')) {
      const [imported, local = imported] = entry
        .trim()
        .replace(/^type\s+/, '')
        .split(/\s+as\s+/);
      if (imported && local === name) return { specifier: match[2] as string, imported };
    }
  }
  return undefined;
}

/**
 * Prop names declared by `interface <name>` or `type <name> = …` in `source`, including those of the interfaces it
 * extends or intersects, declared locally or, when `read` is given, imported from a relative module.
 * `Omit<X, 'a' | 'b'>` removes those keys from `X`. Returns `undefined` when no declaration is found.
 */
export function declaredProps(
  source: string,
  name: string,
  seen = new Set<string>(),
  read?: ModuleReader,
): Set<string> | undefined {
  const code = stripComments(source);
  const escaped = name.replace(/\$/g, '\\$');
  const found = new RegExp(`(?:interface\\s+${escaped}\\b|type\\s+${escaped}\\b\\s*(?:<[^=]*>)?\\s*=)`).exec(code);
  if (!found) {
    const origin = read ? importedFrom(code, name) : undefined;
    const module = origin && read ? read(origin.specifier) : undefined;
    return module && origin ? declaredProps(module.content, origin.imported, seen, module.read) : undefined;
  }
  // Keyed by declaration site: the same name may be declared in two modules (styled and headless parts).
  const key = `${name}\0${found.index}\0${code.length}`;
  if (seen.has(key)) return new Set();
  seen.add(key);
  const props = new Set<string>();
  const rest = code.slice(found.index + found[0].length);
  // Heritage: `extends A, B<...> {` for interfaces, `A & B & {` for type aliases, up to the first body brace.
  const isInterface = found[0].startsWith('interface');
  const end = rest.search(isInterface ? /\{/ : /[{;]/);
  let head = end === -1 ? rest : rest.slice(0, end);
  head = head.replace(/Omit<\s*([A-Za-z_$][\w$]*)\s*,([^>]*)>/g, (_match, target: string, keys: string) => {
    const omitted = new Set([...keys.matchAll(/'([^']+)'|"([^"]+)"/g)].map((key) => key[1] ?? key[2]));
    const inherited = declaredProps(source, target, seen, read);
    if (inherited) for (const prop of inherited) if (!omitted.has(prop)) props.add(prop);
    return '';
  });
  head = head.replace(/'[^']*'|"[^"]*"/g, '');
  for (const reference of head.matchAll(/[A-Za-z_$][\w$]*/g)) {
    const inherited = declaredProps(source, reference[0], seen, read);
    if (inherited) for (const prop of inherited) props.add(prop);
  }
  // Object literal bodies: the interface body, or each `{ … }` member of a type alias union / intersection.
  let open = end !== -1 && rest[end] === '{' ? end : -1;
  while (open !== -1) {
    const body = blockAt(rest, open);
    for (const member of memberNames(body)) props.add(member);
    if (isInterface) break;
    const after = open + body.length + 2;
    const next = /^\s*[|&]\s*\{/.exec(rest.slice(after));
    open = next ? after + next[0].length - 1 : -1;
  }
  return props;
}
