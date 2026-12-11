// Runs after the "Version packages" pull request is merged (no changeset left).
// Tags the shared version (fixed versioning), creates the GitHub Release from the runtime package's changelog,
// and publishes to npm only when NPM_TOKEN is present.
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const manifest: unknown = JSON.parse(await readFile('packages/nameless-ui/package.json', 'utf8'));
if (
  typeof manifest !== 'object' ||
  manifest === null ||
  !('version' in manifest) ||
  typeof manifest.version !== 'string'
) {
  throw new Error('release: packages/nameless-ui/package.json has no version');
}
const version = manifest.version;
const tag = `v${version}`;

function run(cmd: string, args: string[]): string {
  return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
}

if (version === '0.0.0') {
  console.log('release: nothing released yet (0.0.0)');
  process.exit(0);
}

const existing = run('git', ['tag', '--list', tag]);
if (existing === tag) {
  console.log(`release: ${tag} already exists`);
  process.exit(0);
}

if (process.env.NPM_TOKEN) {
  run('pnpm', ['changeset', 'publish']);
} else {
  console.log('release: NPM_TOKEN not set, skipping npm publish');
}

const changelog = await readFile('packages/nameless-ui/CHANGELOG.md', 'utf8').catch(() => '');
const section = changelog.split(/^## /m).find((part) => part.startsWith(`${version}\n`));
const notes = section ? section.slice(version.length).trim() : `Release ${tag}`;

run('git', ['tag', tag]);
run('git', ['push', 'origin', tag]);
// The installable tarball is attached to every release, so the package can be used without the npm registry:
// pnpm add https://github.com/TheoBIET/nameless-ui/releases/download/<tag>/<file>.tgz
const artifacts = join(process.cwd(), 'release-artifacts');
run('pnpm', ['--filter', '@theobiet/nameless-ui', 'pack', '--pack-destination', artifacts]);
const tarballs = run('ls', ['release-artifacts'])
  .split('\n')
  .filter((file) => file.endsWith('.tgz'))
  .map((file) => `release-artifacts/${file}`);
const install = tarballs
  .map((file) => `pnpm add https://github.com/TheoBIET/nameless-ui/releases/download/${tag}/${file.split('/').at(-1)}`)
  .join('\n');
const body = `${notes}\n\n### Install from this release\n\n\`\`\`sh\n${install}\n\`\`\``;
run('gh', ['release', 'create', tag, '--title', tag, '--notes', body, '--verify-tag', ...tarballs]);
console.log(`release: published ${tag}`);
