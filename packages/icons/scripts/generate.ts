import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { icons } from '@phosphor-icons/core';

import { iconVariants } from '../src/types.ts';
import type { IconPath, IconVariant } from '../src/types.ts';
import { parseSvg } from './svg.ts';

export const packageRoot = resolve(import.meta.dirname, '..');
const sourceRoot = resolve(dirname(fileURLToPath(import.meta.resolve('@phosphor-icons/core'))), '..');

export async function generate() {
  const output = join(packageRoot, '.generated');
  await rm(output, { recursive: true, force: true });
  await mkdir(join(output, 'icons'), { recursive: true });
  for (const file of await readdir(join(packageRoot, 'src'))) {
    await writeFile(join(output, file), await readFile(join(packageRoot, 'src', file)));
  }
  const metadata = [];
  const names = new Set<string>();
  const components = new Set<string>();
  const exports = [
    "export { IconProvider, useIconContext } from './context.tsx';",
    "export type { IconProviderProps } from './context.tsx';",
    "export { iconVariants } from './types.ts';",
    "export type { IconProps, IconVariant, IconDefaults } from './types.ts';",
  ];
  const loaders = [];
  const sortedIcons = [...icons].sort((a, b) => {
    if (a.name < b.name) return -1;
    if (a.name > b.name) return 1;
    return 0;
  });
  for (const icon of sortedIcons) {
    const name = icon.name;
    const componentName = `${icon.pascal_name}Icon`;
    if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(name) || names.has(name) || components.has(componentName)) {
      throw new Error(`Invalid or duplicate icon: ${name}`);
    }
    names.add(name);
    components.add(componentName);
    const geometry: Partial<Record<IconVariant, IconPath[]>> = {};
    for (const variant of iconVariants) {
      const suffix = variant === 'regular' ? '' : `-${variant}`;
      geometry[variant] = parseSvg(await readFile(join(sourceRoot, 'assets', variant, `${name}${suffix}.svg`), 'utf8'));
    }
    const category =
      icon.categories.some((category: string) => category === 'brands') || name.endsWith('-logo')
        ? 'brand'
        : icon.categories[0].replace(/ & /g, '-').replaceAll(' ', '-');
    metadata.push({
      name,
      componentName,
      category,
      tags: [...new Set([name, ...name.split('-'), ...icon.tags.filter((tag: string) => !tag.startsWith('*'))])],
      source: '@phosphor-icons/core@2.1.1',
      license: 'MIT',
      variants: iconVariants,
    });
    await writeFile(
      join(output, 'icons', `${name}.tsx`),
      [
        "'use client';",
        "import { useIconContext } from '../context.tsx';",
        "import { IconSvg } from '../render-icon.tsx';",
        "import type { IconGeometry, IconProps } from '../types.ts';",
        `const geometry: IconGeometry = ${JSON.stringify(geometry)};`,
        `export function ${componentName}(props: IconProps) {`,
        '  const defaults = useIconContext();',
        '  return <IconSvg {...props} defaults={defaults} geometry={geometry} />;',
        '}',
        '',
      ].join('\n'),
    );
    exports.push(`export { ${componentName} } from './icons/${name}.tsx';`);
    loaders.push(
      `${JSON.stringify(name)}: () => import('./icons/${name}.tsx').then(module => ({ default: module.${componentName} }))`,
    );
  }
  await writeFile(join(output, 'index.ts'), `${exports.join('\n')}\n`);
  await writeFile(join(output, 'metadata.json'), `${JSON.stringify(metadata, null, 2)}\n`);
  await writeFile(
    join(output, 'dynamic.tsx'),
    [
      "'use client';",
      "import { lazy, Suspense, useMemo } from 'react';",
      "import type { ReactNode } from 'react';",
      "import type { IconProps } from './types.ts';",
      `const loaders = {${loaders.join(',\n')}};`,
      'export type IconName = keyof typeof loaders;',
      'export type DynamicIconProps = IconProps & { name: IconName; fallback?: ReactNode };',
      'export function Icon({ name, fallback = null, ...props }: DynamicIconProps) {',
      '  if (!Object.hasOwn(loaders, name)) throw new Error(`Unknown icon: ${name}`);',
      '  const Component = useMemo(() => lazy(loaders[name]), [name]);',
      '  return <Suspense fallback={fallback}><Component {...props} /></Suspense>;',
      '}',
      '',
    ].join('\n'),
  );
  console.info(`Generated ${metadata.length} icons × ${iconVariants.length} variants.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await generate();
