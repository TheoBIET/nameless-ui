// Runs after the "Version packages" pull request is merged (no changeset left).
// Tags the shared version (fixed versioning), creates the GitHub Release from the runtime package's changelog,
// and publishes to npm only when NPM_TOKEN is present.
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';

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
run('gh', ['release', 'create', tag, '--title', tag, '--notes', notes, '--verify-tag']);
console.log(`release: published ${tag}`);
