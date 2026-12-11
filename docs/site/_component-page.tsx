import { CodeBlock, PropsTable, StoryPreview, TableScroll, useI18n } from '@getnothing/docs';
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
  /** The meta with its prose in the page's language, on a translated page. */
  translated?: ComponentMeta;
}

const en = {
  usage: 'Usage',
  whenToUse: 'When to use',
  whenNotToUse: 'When not to use',
  examples: 'Examples',
  stories: { Variants: 'Variants', Sizes: 'Sizes', States: 'States', Composition: 'Composition' },
  renders: (element: ReactNode, className: ReactNode) => (
    <>
      Renders {element}
      {className && <> with the class {className}</>}.
    </>
  ),
  propsOf: (part: string) => `Props of ${part}`,
  dataAttributesOf: (part: string) => `Data attributes of ${part}`,
  dataAttributeHead: ['Data attribute', 'Values', 'Description'],
  accessibility: 'Accessibility',
  follows: (pattern: ReactNode) => <>Follows the {pattern}.</>,
  pattern: 'WAI-ARIA Authoring Practices pattern',
  keyboard: 'Keyboard',
  keyboardHead: ['Keys', 'Action'],
  tokensIntro: 'Component tokens, declared at the top of the component CSS. Override them on any element.',
  tokensLabel: 'Component tokens',
  tokensHead: ['Token', 'Description'],
  deprecated: 'Deprecated',
  deprecatedSince: (since: string, removeIn: string) => ` since ${since}, removed in ${removeIn}. `,
  useInstead: (name: ReactNode) => <> Use {name} instead.</>,
  deprecatedLabel: (replacement: string | undefined) => `Deprecated${replacement ? `, use ${replacement}` : ''}. `,
  size: 'Size',
  sizeIntro: (entry: ReactNode, modules: ReactNode) => (
    <>
      What {entry} adds to a production bundle, <code>react</code> and <code>react-dom</code> left out since they are
      peers. Tree-shaking keeps only: {modules}.
    </>
  ),
  sizeLabel: 'Bundle size',
  sizeHead: ['Asset', 'Minified', 'Gzip', 'Brotli'],
  javascript: 'JavaScript',
  stylesheet: 'Stylesheet, inside styles.css',
  measured: (method: string) => `Measured on every build with ${method}.`,
};

type Copy = typeof en;

const fr: Copy = {
  usage: 'Utilisation',
  whenToUse: 'Quand l’utiliser',
  whenNotToUse: 'Quand ne pas l’utiliser',
  examples: 'Exemples',
  stories: { Variants: 'Variantes', Sizes: 'Tailles', States: 'États', Composition: 'Composition' },
  renders: (element, className) => (
    <>
      Affiche {element}
      {className && <> avec la classe {className}</>}.
    </>
  ),
  propsOf: (part) => `Props de ${part}`,
  dataAttributesOf: (part) => `Attributs data de ${part}`,
  dataAttributeHead: ['Attribut data', 'Valeurs', 'Description'],
  accessibility: 'Accessibilité',
  follows: (pattern) => <>Suit le {pattern}.</>,
  pattern: 'motif des WAI-ARIA Authoring Practices',
  keyboard: 'Clavier',
  keyboardHead: ['Touches', 'Action'],
  tokensIntro: 'Les tokens du composant, déclarés en haut de son CSS. Redéfinissez-les sur n’importe quel élément.',
  tokensLabel: 'Tokens du composant',
  tokensHead: ['Token', 'Description'],
  deprecated: 'Obsolète',
  deprecatedSince: (since, removeIn) => ` depuis la version ${since}, retiré dans la version ${removeIn}. `,
  useInstead: (name) => <> Utilisez {name} à la place.</>,
  deprecatedLabel: (replacement) => `Obsolète${replacement ? `, utilisez ${replacement}` : ''}. `,
  size: 'Poids',
  sizeIntro: (entry, modules) => (
    <>
      Ce que {entry} ajoute à un bundle de production, sans <code>react</code> ni <code>react-dom</code>, qui sont des
      peer dependencies. Le tree-shaking ne garde que{'\u00a0'}: {modules}.
    </>
  ),
  sizeLabel: 'Poids dans le bundle',
  sizeHead: ['Fichier', 'Minifié', 'Gzip', 'Brotli'],
  javascript: 'JavaScript',
  stylesheet: 'Feuille de style, dans styles.css',
  measured: (method) => `Mesuré à chaque build avec ${method}.`,
};

const es: Copy = {
  usage: 'Uso',
  whenToUse: 'Cuándo usarlo',
  whenNotToUse: 'Cuándo no usarlo',
  examples: 'Ejemplos',
  stories: { Variants: 'Variantes', Sizes: 'Tamaños', States: 'Estados', Composition: 'Composición' },
  renders: (element, className) => (
    <>
      Renderiza {element}
      {className && <> con la clase {className}</>}.
    </>
  ),
  propsOf: (part) => `Props de ${part}`,
  dataAttributesOf: (part) => `Atributos data de ${part}`,
  dataAttributeHead: ['Atributo data', 'Valores', 'Descripción'],
  accessibility: 'Accesibilidad',
  follows: (pattern) => <>Sigue el {pattern}.</>,
  pattern: 'patrón de las WAI-ARIA Authoring Practices',
  keyboard: 'Teclado',
  keyboardHead: ['Teclas', 'Acción'],
  tokensIntro: 'Los tokens del componente, declarados al principio de su CSS. Sobrescríbelos en cualquier elemento.',
  tokensLabel: 'Tokens del componente',
  tokensHead: ['Token', 'Descripción'],
  deprecated: 'Obsoleto',
  deprecatedSince: (since, removeIn) => ` desde la versión ${since}, se elimina en la versión ${removeIn}. `,
  useInstead: (name) => <> Usa {name} en su lugar.</>,
  deprecatedLabel: (replacement) => `Obsoleto${replacement ? `, usa ${replacement}` : ''}. `,
  size: 'Peso',
  sizeIntro: (entry, modules) => (
    <>
      Lo que {entry} añade a un bundle de producción, sin <code>react</code> ni <code>react-dom</code>, que son peer
      dependencies. El tree-shaking solo conserva: {modules}.
    </>
  ),
  sizeLabel: 'Peso en el bundle',
  sizeHead: ['Archivo', 'Minificado', 'Gzip', 'Brotli'],
  javascript: 'JavaScript',
  stylesheet: 'Hoja de estilos, dentro de styles.css',
  measured: (method) => `Medido en cada build con ${method}.`,
};

const COPY = { en, fr, es };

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
function Deprecated({ deprecation, copy }: { deprecation: Deprecation | undefined; copy: Copy }) {
  if (!deprecation) return null;
  return (
    <p className="site-deprecated" role="note">
      <strong>{copy.deprecated}</strong>
      {copy.deprecatedSince(deprecation.since, deprecation.removeIn)}
      {deprecation.reason}
      {deprecation.replacement && copy.useInstead(<code>{deprecation.replacement}</code>)}
    </p>
  );
}

/** A table cell's prefix for a deprecated row. */
function deprecatedLabel(deprecation: Deprecation | undefined, copy: Copy): string {
  return deprecation ? copy.deprecatedLabel(deprecation.replacement) : '';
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

function SizeSection({ size, method, copy }: { size: ComponentSize; method: string | null; copy: Copy }) {
  const kept = size.modules.filter((module) => module !== 'utils');
  const modules = [...kept, ...size.packages].map((module, index) => (
    <Fragment key={module}>
      {index > 0 && ', '}
      <code>{module}</code>
    </Fragment>
  ));
  return (
    <>
      <h2 id="size">{copy.size}</h2>
      <p>{copy.sizeIntro(<code>{size.import}</code>, modules)}</p>
      <Table
        label={copy.sizeLabel}
        head={copy.sizeHead}
        rows={[
          { key: 'js', cells: [copy.javascript, ...sizeCells(size.js)] },
          ...(size.css ? [{ key: 'css', cells: [copy.stylesheet, ...sizeCells(size.css)] }] : []),
        ]}
      />
      {method && (
        <p>
          <small>{copy.measured(method)}</small>
        </p>
      )}
    </>
  );
}

/** One component's page, generated from its `*.meta.ts` and its stories. */
export default function ComponentPage({
  meta: imported,
  stories,
  examples,
  size,
  sizeMethod,
  translated,
}: ComponentPageProps) {
  const copy = COPY[useI18n().locale];
  const meta = translated ?? imported.meta;
  const has = (name: string) => stories !== undefined && name in stories;
  const shown = STORIES.filter(has);
  const [first, ...rest] = meta.examples;
  return (
    <>
      <Deprecated deprecation={meta.deprecated} copy={copy} />
      <h2 id="usage">{copy.usage}</h2>
      {stories && has('Default') && <Preview stories={stories} name="Default" />}
      {first && <Code html={examples[0]} />}
      <List title={copy.whenToUse} items={meta.whenToUse} />
      <List title={copy.whenNotToUse} items={meta.whenNotToUse} />

      <h2 id="examples">{copy.examples}</h2>
      {stories &&
        shown.map((name) => (
          <Fragment key={name}>
            <h3>{copy.stories[name]}</h3>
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
            {part.description}{' '}
            {copy.renders(<code>{part.element}</code>, part.className && <code>{part.className}</code>)}
          </p>
          <Deprecated deprecation={part.deprecated} copy={copy} />
          {part.props.length > 0 && (
            <PropsTable
              rows={part.props.map((prop) => ({
                ...prop,
                description: `${deprecatedLabel(prop.deprecated, copy)}${prop.description}`,
              }))}
              label={copy.propsOf(part.name)}
            />
          )}
          {part.dataAttributes && part.dataAttributes.length > 0 && (
            <Table
              label={copy.dataAttributesOf(part.name)}
              head={copy.dataAttributeHead}
              rows={part.dataAttributes.map((attribute) => ({
                key: attribute.name,
                cells: [
                  <code key="n">{attribute.name}</code>,
                  <code key="v">{attribute.values}</code>,
                  `${deprecatedLabel(attribute.deprecated, copy)}${attribute.description}`,
                ],
              }))}
            />
          )}
        </Fragment>
      ))}

      <h2 id="accessibility">{copy.accessibility}</h2>
      {meta.accessibility.pattern && <p>{copy.follows(<a href={meta.accessibility.pattern}>{copy.pattern}</a>)}</p>}
      {meta.accessibility.keyboard.length > 0 && (
        <Table
          label={copy.keyboard}
          head={copy.keyboardHead}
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
          <p>{copy.tokensIntro}</p>
          <Table
            label={copy.tokensLabel}
            head={copy.tokensHead}
            rows={meta.tokens.map((token) => ({
              key: token.name,
              cells: [
                <code key="t">{token.name}</code>,
                `${deprecatedLabel(token.deprecated, copy)}${token.description}`,
              ],
            }))}
          />
        </>
      )}

      {size && <SizeSection size={size} method={sizeMethod ?? null} copy={copy} />}
    </>
  );
}
