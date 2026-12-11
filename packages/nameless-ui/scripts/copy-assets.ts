// Copies every non-TypeScript asset (CSS, JSON) from src/ to dist/, preserving paths, then copies the built icon
// workspace (@nameless-ui/icons) into dist/icons/ so it ships as the `./icons` subpath of the published package.
import { cp, readdir, stat } from 'node:fs/promises';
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

const icons = join(root, '..', 'icons', 'dist');
const iconsBuilt = await stat(icons).then(
  () => true,
  () => false,
);
if (!iconsBuilt) throw new Error('packages/icons/dist is missing — build @nameless-ui/icons first');
await cp(icons, join(dist, 'icons'), { recursive: true });
await cp(join(root, '..', '..', 'THIRD_PARTY_NOTICES.md'), join(root, 'THIRD_PARTY_NOTICES.md'));
console.log('copied icons to dist/icons/');
