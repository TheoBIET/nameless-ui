import { CodeBlock, PropsTable, StoryPreview } from '@getnothing/docs';
import type { ReactNode } from 'react';

import type { ComponentMeta } from '../../src/meta/types.ts';

import './_component-page.css';

export interface ComponentPageProps {
  slug: string;
  meta: { meta: ComponentMeta };
  /** The `*.stories.tsx` namespace, when the component has stories. */
  stories?: Record<string, unknown>;
  /** `meta.examples[i].code`, highlighted at build time. */
  examples: string[];
}

const STORIES = ['Variants', 'Sizes', 'States', 'Composition'] as const;

function Preview({ stories, name }: { stories: Record<string, unknown>; name: string }) {
  return (
    <div className="site-preview" data-story={name}>
      <StoryPreview stories={stories} name={name} />
    </div>
  );
}

function Code({ html }: { html: string | undefined }) {
  if (html === undefined) return null;
  return <CodeBlock className="shiki" dangerouslySetInnerHTML={{ __html: html }} />;
}

function List({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <>
      <h3>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  );
}

function Table({ head, rows }: { head: string[]; rows: Array<{ key: string; cells: ReactNode[] }> }) {
  return (
    <div className="nd-table-scroll">
      <table>
        <thead>
          <tr>
            {head.map((cell) => (
              <th key={cell} scope="col">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              {row.cells.map((cell, index) => (
                // oxlint-disable-next-line react/no-array-index-key -- fixed columns
                <td key={index}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** One component's page, generated from its `*.meta.ts` and its stories. */
export default function ComponentPage({ meta: { meta }, stories, examples }: ComponentPageProps) {
  const has = (name: string) => stories !== undefined && name in stories;
  const shown = STORIES.filter(has);
  const [first, ...rest] = meta.examples;
  return (
    <>
      <h2 id="usage">Usage</h2>
      {stories && has('Default') && <Preview stories={stories} name="Default" />}
      {first && <Code html={examples[0]} />}
      <List title="When to use" items={meta.whenToUse} />
      <List title="When not to use" items={meta.whenNotToUse} />

      <h2 id="examples">Examples</h2>
      {stories &&
        shown.map((name) => (
          <section key={name} aria-labelledby={`story-${name.toLowerCase()}`}>
            <h3 id={`story-${name.toLowerCase()}`}>{name}</h3>
            <Preview stories={stories} name={name} />
          </section>
        ))}
      {rest.map((example, index) => (
        <section key={example.title} aria-label={example.title}>
          <h3>{example.title}</h3>
          {example.description && <p>{example.description}</p>}
          <Code html={examples[index + 1]} />
        </section>
      ))}

      <h2 id="api">API</h2>
      {meta.parts.map((part) => (
        <section key={part.name} aria-label={part.name}>
          <h3>
            <code>{part.name}</code>
          </h3>
          <p>
            {part.description} Renders <code>{part.element}</code>.
          </p>
          {part.props.length > 0 && <PropsTable rows={part.props} />}
          {part.dataAttributes && part.dataAttributes.length > 0 && (
            <Table
              head={['Data attribute', 'Values', 'Description']}
              rows={part.dataAttributes.map((attribute) => ({
                key: attribute.name,
                cells: [
                  <code key="n">{attribute.name}</code>,
                  <code key="v">{attribute.values}</code>,
                  attribute.description,
                ],
              }))}
            />
          )}
        </section>
      ))}

      <h2 id="accessibility">Accessibility</h2>
      {meta.accessibility.pattern && (
        <p>
          Follows the <a href={meta.accessibility.pattern}>WAI-ARIA Authoring Practices pattern</a>.
        </p>
      )}
      {meta.accessibility.keyboard.length > 0 && (
        <Table
          head={['Keys', 'Action']}
          rows={meta.accessibility.keyboard.map((entry) => ({
            key: entry.keys,
            cells: [<kbd key="k">{entry.keys}</kbd>, entry.description],
          }))}
        />
      )}
      {meta.accessibility.notes.length > 0 && (
        <ul>
          {meta.accessibility.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}

      {meta.tokens.length > 0 && (
        <>
          <h2 id="tokens">Tokens</h2>
          <p>Component tokens, declared at the top of the component CSS. Override them on any element.</p>
          <Table
            head={['Token', 'Description']}
            rows={meta.tokens.map((token) => ({
              key: token.name,
              cells: [<code key="t">{token.name}</code>, token.description],
            }))}
          />
        </>
      )}
    </>
  );
}
