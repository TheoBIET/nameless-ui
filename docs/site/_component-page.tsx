import { CodeBlock, PropsTable, StoryPreview, TableScroll } from '@getnothing/docs';
import { Fragment, type ReactNode } from 'react';

import type { ComponentSize, Size } from '../../scripts/size.ts';
import type { ComponentMeta, Deprecation } from '../../src/meta/types.ts';

import './_component-page.css';

export interface ComponentPageProps {
  slug: string;
  meta: { meta: ComponentMeta };
  /** The `*.stories.tsx` namespace, when the component has stories. */
  stories?: Record<string, unknown>;
  /** `meta.examples[i].code`, highlighted at build time. */
  examples: string[];
  /** This component's entry in dist/size.json, when the package was built before the docs. */
  size?: ComponentSize | null;
  /** How the sizes were measured (dist/size.json `method`). */
  sizeMethod?: string | null;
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

/** ADR-020: a deprecated name stays documented until `removeIn`, with what to use instead. */
function Deprecated({ deprecation }: { deprecation: Deprecation | undefined }) {
  if (!deprecation) return null;
  return (
    <p className="site-deprecated" role="note">
      <strong>Deprecated</strong> since {deprecation.since}, removed in {deprecation.removeIn}. {deprecation.reason}
      {deprecation.replacement && (
        <>
          {' '}
          Use <code>{deprecation.replacement}</code> instead.
        </>
      )}
    </p>
  );
}

/** A table cell's prefix for a deprecated row. */
function deprecatedLabel(deprecation: Deprecation | undefined): string {
  if (!deprecation) return '';
  return `Deprecated${deprecation.replacement ? `, use ${deprecation.replacement}` : ''}. `;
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

interface TableProps {
  /** Names the scrollable region; unique on the page. */
  label: string;
  head: string[];
  rows: Array<{ key: string; cells: ReactNode[] }>;
}

function Table({ label, head, rows }: TableProps) {
  return (
    <TableScroll label={label}>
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
    </TableScroll>
  );
}

const kB = (bytes: number) => `${(bytes / 1000).toFixed(1)} kB`;

function sizeCells(size: Size): ReactNode[] {
  return [kB(size.min), <strong key="g">{kB(size.gzip)}</strong>, kB(size.brotli)];
}

function SizeSection({ size, method }: { size: ComponentSize; method: string | null }) {
  const kept = size.modules.filter((module) => module !== 'utils');
  return (
    <>
      <h2 id="size">Size</h2>
      <p>
        What <code>{size.import}</code> adds to a production bundle, <code>react</code> and <code>react-dom</code> left
        out since they are peers. Tree-shaking keeps only:{' '}
        {[...kept, ...size.packages].map((module, index) => (
          <Fragment key={module}>
            {index > 0 && ', '}
            <code>{module}</code>
          </Fragment>
        ))}
        .
      </p>
      <Table
        label="Bundle size"
        head={['Asset', 'Minified', 'Gzip', 'Brotli']}
        rows={[
          { key: 'js', cells: ['JavaScript', ...sizeCells(size.js)] },
          ...(size.css ? [{ key: 'css', cells: ['Stylesheet, inside styles.css', ...sizeCells(size.css)] }] : []),
        ]}
      />
      {method && (
        <p>
          <small>Measured on every build with {method}.</small>
        </p>
      )}
    </>
  );
}

/** One component's page, generated from its `*.meta.ts` and its stories. */
export default function ComponentPage({ meta: { meta }, stories, examples, size, sizeMethod }: ComponentPageProps) {
  const has = (name: string) => stories !== undefined && name in stories;
  const shown = STORIES.filter(has);
  const [first, ...rest] = meta.examples;
  return (
    <>
      <Deprecated deprecation={meta.deprecated} />
      <h2 id="usage">Usage</h2>
      {stories && has('Default') && <Preview stories={stories} name="Default" />}
      {first && <Code html={examples[0]} />}
      <List title="When to use" items={meta.whenToUse} />
      <List title="When not to use" items={meta.whenNotToUse} />

      <h2 id="examples">Examples</h2>
      {stories &&
        shown.map((name) => (
          <Fragment key={name}>
            <h3>{name}</h3>
            <Preview stories={stories} name={name} />
          </Fragment>
        ))}
      {rest.map((example, index) => (
        <Fragment key={example.title}>
          <h3>{example.title}</h3>
          {example.description && <p>{example.description}</p>}
          <Code html={examples[index + 1]} />
        </Fragment>
      ))}

      <h2 id="api">API</h2>
      {meta.parts.map((part) => (
        <Fragment key={part.name}>
          <h3>
            <code>{part.name}</code>
          </h3>
          <p>
            {part.description} Renders <code>{part.element}</code>
            {part.className && (
              <>
                {' '}
                with the class <code>{part.className}</code>
              </>
            )}
            .
          </p>
          <Deprecated deprecation={part.deprecated} />
          {part.props.length > 0 && (
            <PropsTable
              rows={part.props.map((prop) => ({
                ...prop,
                description: `${deprecatedLabel(prop.deprecated)}${prop.description}`,
              }))}
              label={`Props of ${part.name}`}
            />
          )}
          {part.dataAttributes && part.dataAttributes.length > 0 && (
            <Table
              label={`Data attributes of ${part.name}`}
              head={['Data attribute', 'Values', 'Description']}
              rows={part.dataAttributes.map((attribute) => ({
                key: attribute.name,
                cells: [
                  <code key="n">{attribute.name}</code>,
                  <code key="v">{attribute.values}</code>,
                  `${deprecatedLabel(attribute.deprecated)}${attribute.description}`,
                ],
              }))}
            />
          )}
        </Fragment>
      ))}

      <h2 id="accessibility">Accessibility</h2>
      {meta.accessibility.pattern && (
        <p>
          Follows the <a href={meta.accessibility.pattern}>WAI-ARIA Authoring Practices pattern</a>.
        </p>
      )}
      {meta.accessibility.keyboard.length > 0 && (
        <Table
          label="Keyboard"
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
            label="Component tokens"
            head={['Token', 'Description']}
            rows={meta.tokens.map((token) => ({
              key: token.name,
              cells: [<code key="t">{token.name}</code>, `${deprecatedLabel(token.deprecated)}${token.description}`],
            }))}
          />
        </>
      )}

      {size && <SizeSection size={size} method={sizeMethod ?? null} />}
    </>
  );
}
