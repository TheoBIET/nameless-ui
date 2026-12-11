import { execFileSync } from 'node:child_process';
import { copyFile, rm } from 'node:fs/promises';
import { join } from 'node:path';

import { generate, packageRoot } from './generate.ts';

await generate();
await rm(join(packageRoot, 'dist'), { recursive: true, force: true });
execFileSync('tsc', ['-p', 'tsconfig.build.json'], { cwd: packageRoot, stdio: 'inherit' });
await copyFile(join(packageRoot, '.generated/metadata.json'), join(packageRoot, 'dist/metadata.json'));
await copyFile(join(packageRoot, 'THIRD_PARTY_NOTICES.md'), join(packageRoot, 'dist/THIRD_PARTY_NOTICES.md'));
