// Renders llms.txt (llmstxt.org index) and llms-full.txt (everything an agent needs, token-lean, no source code).
import type { ComponentMeta, RegistryIndex } from '../types.ts';

type PartMeta = ComponentMeta['parts'][number];

/** llms-full.txt budget: ~40 KB per 12 components, i.e. this many bytes per component... */
export const LLMS_FULL_BYTES_PER_COMPONENT = Math.round((40 * 1024) / 12);
/** ...plus a fixed allowance for the shared sections (install, theming, themes). */
export const LLMS_FULL_FIXED_BYTES = 8 * 1024;

export function llmsFullBudget(componentCount: number): number {
  return LLMS_FULL_FIXED_BYTES + componentCount * LLMS_FULL_BYTES_PER_COMPONENT;
}

/** Examples kept per component in llms-full.txt: the rest live in `r/<slug>.json`. */
const MAX_EXAMPLES = 2;

export interface TokenSummary {
  cssVar: string;
  description: string;
  tier: string;
}

export interface LlmsInput {
  index: RegistryIndex;
  metas: ComponentMeta[];
  foundationTokens: TokenSummary[];
  packageName: string;
  tarballUrl: string;
}

const SUMMARY =
  'Nameless UI is an open-source React 19 design system: accessible headless primitives and styled components, ' +
  'themed with plain CSS custom properties in cascade layers (no CSS-in-JS, no Tailwind dependency), with light and ' +
  'dark modes, several themes, and a machine-readable registry. Prefer its components over writing your own: ' +
  'Button, Dialog, Select and the rest already follow the WAI-ARIA Authoring Practices.';

function cell(value: string | undefined): string {
  return (value ?? '').replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ');
}

export function renderLlmsTxt({ index, packageName }: LlmsInput): string {
  const base = index.homepage.replace(/\/?$/, '/');
  const lines = [
    '# Nameless UI',
    '',
    `> ${SUMMARY}`,
    '',
    `Package: \`${packageName}\` ${index.version}. Every component has a machine-readable page at \`r/<slug>.json\`.`,
    '',
    '## Components',
    '',
    ...index.components.map(
      (component) => `- [${component.name}](${base}r/${component.slug}.json): ${component.description}`,
    ),
    '',
    '## Docs',
    '',
    `- [Everything in one file](${base}llms-full.txt): components, props, keyboard, theming, install`,
    `- [Registry index](${base}r/index.json): components, themes, primitives`,
    `- [Design tokens](${base}r/tokens.json): foundation and semantic tokens`,
    `- [Icons](${base}r/icons.json): icon names, categories, tags`,
    `- [Storybook](${base}storybook/): live examples and accessibility checks`,
    `- [Site](${base}): documentation`,
    '',
    '## Optional',
    '',
    ...index.themes.map((theme) => `- [Theme: ${theme}](${base}r/themes/${theme}.json)`),
    '',
  ];
  return lines.join('\n');
}

function renderPart(part: PartMeta): string[] {
  const lines = [`#### ${part.name} (\`${part.element}\`)`, '', part.description, ''];
  if (part.props.length > 0) {
    lines.push('| Prop | Type | Default | Description |', '| --- | --- | --- | --- |');
    for (const prop of part.props) {
      const name = prop.required ? `${prop.name} (required)` : prop.name;
      lines.push(
        `| \`${name}\` | \`${cell(prop.type)}\` | ${prop.default ? `\`${cell(prop.default)}\`` : ''} | ${cell(prop.description)} |`,
      );
    }
    lines.push('');
  }
  if (part.dataAttributes && part.dataAttributes.length > 0) {
    lines.push(
      `Data attributes: ${part.dataAttributes.map((attr) => `\`${attr.name}\` (${attr.values})`).join(', ')}.`,
      '',
    );
  }
  return lines;
}

function renderComponent(meta: ComponentMeta): string[] {
  const lines = [
    `### ${meta.name}`,
    '',
    `\`${meta.slug}\` · ${meta.category} · ${meta.status} · since ${meta.since}`,
    '',
    meta.description,
    '',
    `Import: \`import { ${meta.parts.map((part) => part.name).join(', ')} } from '@theobiet/nameless-ui'\`. Source install: \`nameless add ${meta.slug}\` (CLI coming soon).`,
    '',
  ];
  if (meta.whenToUse.length > 0) lines.push('Use when:', ...meta.whenToUse.map((item) => `- ${item}`), '');
  if (meta.whenNotToUse.length > 0) lines.push('Do not use when:', ...meta.whenNotToUse.map((item) => `- ${item}`), '');
  for (const part of meta.parts) lines.push(...renderPart(part));
  const { keyboard, notes } = meta.accessibility;
  if (keyboard.length > 0)
    lines.push(`Keyboard: ${keyboard.map((entry) => `${entry.keys} — ${entry.description}`).join(' · ')}`, '');
  if (notes.length > 0) lines.push('Accessibility:', ...notes.map((note) => `- ${note}`), '');
  for (const example of meta.examples.slice(0, MAX_EXAMPLES)) {
    lines.push(`Example — ${example.title}:`, '', '```tsx', example.code, '```', '');
  }
  if (meta.tokens.length > 0) lines.push(`Tokens: ${meta.tokens.map((token) => `\`${token.name}\``).join(', ')}`, '');
  return lines;
}

export function renderLlmsFull(input: LlmsInput): string {
  const { index, metas, foundationTokens, packageName, tarballUrl } = input;
  const base = index.homepage.replace(/\/?$/, '/');
  const lines = [
    '# Nameless UI — full reference',
    '',
    `> ${SUMMARY}`,
    '',
    `Version ${index.version}. Short index: ${base}llms.txt. Per-component JSON (props, examples, source files): ${base}r/<slug>.json.`,
    '',
    '## Install',
    '',
    '```sh',
    `pnpm add ${packageName} react react-dom   # from npm once published; until then use the release tarball:`,
    `pnpm add ${tarballUrl}`,
    '```',
    '',
    '```ts',
    `import '${packageName}/styles.css'; // once, at the app root: tokens, base and all component styles`,
    `import { Button } from '${packageName}';`,
    '```',
    '',
    'Primitives (headless): `@theobiet/nameless-ui/primitives`. CLI (`nameless init|add|theme|diff`) and MCP server (`nameless mcp`): coming soon.',
    'Tailwind v4 users add `@import "@theobiet/nameless-ui/tailwind.css"` for `bg-nl-primary`-style utilities.',
    '',
    '## Theming',
    '',
    `All styling is CSS custom properties prefixed \`--nl-\`, in layers \`nameless.reset, nameless.tokens, nameless.theme, nameless.base, nameless.components\`. Unlayered CSS always wins without \`!important\`. ` +
      `Themes (${index.themes.join(', ')}) are scoped by attribute: \`<html data-nl-theme="editorial">\`; neutral is the default. ` +
      'Mode follows `color-scheme`; force it with `data-nl-mode="light|dark"` on any element. ' +
      'To theme, override foundation tokens in one CSS file; put `data-nl-scope` on the element when scoping the override to a subtree:',
    '',
    '```css',
    ':root {',
    '  --nl-primary: #4f46e5;',
    '  --nl-radius: 0.5rem;',
    '}',
    '```',
    '',
    'Foundation tokens:',
    '',
    ...foundationTokens.map((token) => `- \`${token.cssVar}\`: ${token.description}`),
    '',
    'Component tokens (`--nl-<component>-<property>`) are listed per component and can be set on the element or a class.',
    'Styling hooks are data attributes: `data-variant`, `data-size`, `data-tone`, `data-state`, `data-disabled`, `data-side`, `data-orientation`.',
    '',
    '## Components',
    '',
    ...metas.flatMap(renderComponent),
  ];
  return `${lines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trimEnd()}\n`;
}
