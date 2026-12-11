// Copies every non-TypeScript asset (CSS, JSON) from src/ to dist/, preserving paths.
import { cp, readdir } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const dist = join(root, 'dist');
const ASSET = /\.(css|json)$/;

const entries = await readdir(src, { recursive: true, withFileTypes: true });
const assets = entries.filter((entry) => entry.isFile() && ASSET.test(entry.name));
await Promise.all(
  assets.map((entry) => {
    const from = join(entry.parentPath, entry.name);
    return cp(from, join(dist, relative(src, from)));
  }),
);
console.log(`copied ${assets.length} asset(s) to dist/`);
