import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';

import { REGISTRY_ROOT, discoverComponents } from './discover.ts';
import { checkExamples, documentedExamples, uiExportNames, wrapExample } from './examples.ts';

const ui = new Set(['Button', 'IconButton', 'Switch']);

describe('wrapExample', () => {
  it('imports the @getnothing/ui names a snippet uses and returns its JSX in a fragment', () => {
    const { content } = wrapExample(
      { slug: 'button', title: 'Two', code: '<Button>A</Button>\n<Button>B</Button>' },
      ui,
    );
    expect(content).toContain("import { Button } from '@getnothing/ui';");
    expect(content).not.toContain('IconButton');
    expect(content).toMatch(/return \(\n {4}<>\n<Button>A<\/Button>\n<Button>B<\/Button>\n {4}<\/>/);
  });

  it('hoists the snippet imports and keeps leading statements in the component body', () => {
    const code = [
      "import { useState } from 'react';",
      '',
      'const [on, setOn] = useState(false);',
      '<Switch aria-label="On" checked={on} onCheckedChange={setOn} />',
    ].join('\n');
    const { content, lineMap } = wrapExample({ slug: 'switch', title: 'Controlled', code }, ui);
    const lines = content.split('\n');
    expect(lines[1]).toBe("import { useState } from 'react';");
    expect(lines[2]).toBe("import { Switch } from '@getnothing/ui';");
    const statement = lines.indexOf('const [on, setOn] = useState(false);');
    expect(statement).toBeGreaterThan(lines.indexOf('export function Example() {'));
    expect(lineMap[statement]).toBe(3);
  });

  it('does not import a name the snippet already imports', () => {
    const code = "import { Button } from '@getnothing/ui';\n<Button>A</Button>";
    const { content } = wrapExample({ slug: 'button', title: 'Own import', code }, ui);
    expect(content.match(/from '@getnothing\/ui'/g)).toHaveLength(1);
  });

  it('names files by slug, position and title', () => {
    const { fileName } = wrapExample({ slug: 'icon-button', title: 'Named by another element', code: '' }, ui, 1);
    expect(fileName).toBe('icon-button.02-named-by-another-element.tsx');
  });
});

describe('checkExamples', { timeout: 60_000 }, () => {
  let dir: string;
  beforeEach(async () => {
    // Inside the repository, like the real output, so packages resolve from node_modules.
    const parent = join(REGISTRY_ROOT, 'dist', 'examples-test');
    await mkdir(parent, { recursive: true });
    dir = await mkdtemp(join(parent, 'run-'));
  });
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it('reports a snippet that uses a name it does not import, at the snippet line', async () => {
    const problems = await checkExamples(
      [
        {
          slug: 'icon-button',
          title: 'Missing import',
          code: '<h2 id="title">Notifications</h2>\n<IconButton aria-labelledby="title"><BellIcon /></IconButton>',
        },
      ],
      { dir },
    );
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatch(/^icon-button: example "Missing import" does not compile \(line 2, column \d+\)/);
    expect(problems[0]).toContain("Cannot find name 'BellIcon'");
  });

  it('reports a prop the component does not accept', async () => {
    const problems = await checkExamples(
      [{ slug: 'button', title: 'Wrong prop', code: '<Button tone="purple">A</Button>' }],
      { dir },
    );
    expect(problems.join('\n')).toMatch(/button: example "Wrong prop" does not compile \(line 1, column \d+\)/);
  });

  it('compiles every documented example of the real components', async () => {
    const examples = documentedExamples(await discoverComponents());
    expect(examples.length).toBeGreaterThan(0);
    expect(await checkExamples(examples, { dir, uiExports: await uiExportNames() })).toEqual([]);
  });
});
