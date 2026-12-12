// ui does not depend on @getnothing/docs (it would be a cycle): type-only import, erased at runtime.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import type { DocsConfig, GeneratedPage, Locale } from '@getnothing/docs';

import type { SizeReport } from './scripts/size.ts';
import { translateMeta } from './src/meta/translate.ts';
import type { ComponentMeta, MetaTranslation } from './src/meta/types.ts';

const COMPONENTS = 'src/components';
// Written by `build` (scripts/size.ts). Absent only when the docs run before a build: the pages then omit sizes.
const SIZE = 'dist/size.json';

function sizeReport(root: string): SizeReport | null {
  const path = join(root, SIZE);
  return existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as SizeReport) : null;
}

/** The words of a component page's sidebar group and table of contents, per language. */
const PAGE_WORDS = {
  en: {
    group: 'Components',
    aiGroup: 'AI components',
    usage: 'Usage',
    examples: 'Examples',
    accessibility: 'Accessibility',
    size: 'Size',
  },
  fr: {
    group: 'Composants',
    aiGroup: 'Composants IA',
    usage: 'Utilisation',
    examples: 'Exemples',
    accessibility: 'Accessibilité',
    size: 'Poids',
  },
  es: {
    group: 'Componentes',
    aiGroup: 'Componentes de IA',
    usage: 'Uso',
    examples: 'Ejemplos',
    accessibility: 'Accesibilidad',
    size: 'Peso',
  },
} satisfies Record<Locale, Record<string, string>>;

/**
 * Search descriptions written for the components whose own description has no sentence break between 70 and 160
 * characters, by slug and locale.
 */
const SEO_DESCRIPTIONS: Readonly<Record<string, Partial<Record<Locale, string>>>> = {
  accordion: {
    en: 'Stacked sections, each shown and hidden by its heading: one open at a time or several, an animated height, closed content that find-in-page still opens.',
    fr: 'Des sections empilées, affichées et masquées par leur titre : une ou plusieurs ouvertes, hauteur animée, contenu fermé trouvé par la recherche dans la page.',
    es: 'Secciones apiladas que su encabezado muestra u oculta: una o varias abiertas, altura animada y contenido cerrado que la búsqueda en la página encuentra.',
  },
  dialog: {
    en: 'A modal window over the page for a task or a decision: focus is trapped and restored, Escape or the backdrop closes it, full screen on narrow viewports.',
    fr: 'Une fenêtre modale au-dessus de la page pour une tâche ou une décision : focus piégé puis restauré, fermée par Escape ou le voile, plein écran sur mobile.',
    es: 'Una ventana modal sobre la página para una tarea o una decisión: el foco queda atrapado y se restaura, Escape o el fondo la cierran; pantalla completa en móvil.',
  },
  popover: {
    en: 'Rich, interactive content in a floating panel anchored to a trigger: non-modal by default, modal on demand, closed with Escape or an outside click.',
  },
  'streaming-text': {
    en: 'Text that grows while a response streams in: plain paragraphs or your Markdown renderer, a caret while streaming, completed blocks reported for announcement.',
  },
  tabs: {
    en: 'Layered sections of content shown one at a time: underline, pills or enclosed, two sizes, an animated indicator, horizontal or vertical.',
    fr: 'Des sections de contenu superposées, affichées une à la fois : underline, pills ou enclosed, deux tailles, indicateur animé, horizontal ou vertical.',
    es: 'Secciones de contenido superpuestas que se muestran de una en una: underline, pills o enclosed, dos tamaños, indicador animado, horizontal o vertical.',
  },
  checkbox: {
    fr: 'Une case à cocher à trois états (cochée, non cochée, indéterminée) qui fonctionne dans les formulaires natifs : nom, valeur, champ requis, réinitialisation.',
    es: 'Una casilla de tres estados (marcada, desmarcada, indeterminada) que funciona en formularios nativos: nombre, valor, campo obligatorio y restablecimiento.',
  },
  input: {
    fr: 'Champ de saisie de texte sur une ligne : trois tailles, un état invalide et des emplacements de début et de fin pour icônes, préfixes, unités ou boutons.',
  },
  textarea: {
    fr: 'Saisie de texte sur plusieurs lignes : trois tailles, état invalide, hauteur ajustée entre un minimum et un maximum de lignes, compteur de caractères.',
    es: 'Campo de texto de varias líneas: tres tamaños, estado no válido, altura ajustada entre un mínimo y un máximo de líneas, y contador de caracteres.',
  },
};

/** Search engines show about 160 characters of a description. */
const SEO_DESCRIPTION_MAX = 160;

/**
 * A component's description for search results: the one written for it, else its code spans as plain text, cut to
 * the leading sentences that fit when it is longer than search engines show. The page keeps the whole description.
 */
function seoDescription(slug: string, locale: Locale, description: string): string {
  const written = SEO_DESCRIPTIONS[slug]?.[locale];
  if (written !== undefined) return written;
  const plain = description.replaceAll('`', '');
  if (plain.length <= SEO_DESCRIPTION_MAX) return plain;
  let fit = '';
  for (const sentence of plain.match(/[^.!?]+[.!?]+(?:\s+|$)/g) ?? []) {
    if ((fit + sentence).trim().length > SEO_DESCRIPTION_MAX) break;
    fit += sentence;
  }
  return fit.trim() || plain;
}

/**
 * One page per component and language: English from `<slug>.meta.ts`, another language when the component has a
 * `<slug>.meta.<locale>.ts` translation (without one, the site shows the English page with a notice).
 */
async function componentPages(
  root: string,
  highlight: (code: string, lang: string) => Promise<string>,
  locales: Locale[],
  defaultLocale: Locale,
): Promise<GeneratedPage[]> {
  const slugs = readdirSync(join(root, COMPONENTS), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((slug) => readdirSync(join(root, COMPONENTS, slug)).includes(`${slug}.meta.ts`));
  const report = sizeReport(root);
  const pages = await Promise.all(
    slugs.map(async (slug) => {
      const metaPath = `${COMPONENTS}/${slug}/${slug}.meta.ts`;
      const storiesPath = `${COMPONENTS}/${slug}/${slug}.stories.tsx`;
      const { meta } = (await import(join(root, metaPath))) as { meta: ComponentMeta };
      const hasStories = readdirSync(join(root, COMPONENTS, slug)).includes(`${slug}.stories.tsx`);
      const examples = await Promise.all(meta.examples.map((example) => highlight(example.code, 'tsx')));
      const versions = await Promise.all(
        locales.map(async (locale) => {
          const translationPath = `${COMPONENTS}/${slug}/${slug}.meta.${locale}.ts`;
          if (locale !== defaultLocale && !existsSync(join(root, translationPath))) return null;
          const translated =
            locale === defaultLocale
              ? undefined
              : translateMeta(
                  meta,
                  ((await import(join(root, translationPath))) as { translation: MetaTranslation }).translation,
                );
          const words = PAGE_WORDS[locale];
          return {
            route: `/components/${slug}/`,
            locale,
            title: meta.name,
            description: (translated ?? meta).description,
            seo: { description: seoDescription(slug, locale, (translated ?? meta).description) },
            module: 'docs/site/_component-page.tsx',
            imports: hasStories ? { meta: metaPath, stories: storiesPath } : { meta: metaPath },
            props: {
              slug,
              examples,
              size: report?.components[slug] ?? null,
              sizeMethod: report?.method ?? null,
              ...(translated ? { translated } : {}),
            },
            // AI components get their own group: experimental, and only useful in an AI interface.
            sidebar: { group: meta.category === 'ai' ? words.aiGroup : words.group, label: meta.name },
            editPath: locale === defaultLocale ? metaPath : translationPath,
            toc: [
              { id: 'usage', text: words.usage, depth: 2 },
              { id: 'examples', text: words.examples, depth: 2 },
              { id: 'api', text: 'API', depth: 2 },
              { id: 'accessibility', text: words.accessibility, depth: 2 },
              ...(meta.tokens.length > 0 ? [{ id: 'tokens', text: 'Tokens', depth: 2 as const }] : []),
              ...(report?.components[slug] ? [{ id: 'size', text: words.size, depth: 2 as const }] : []),
            ],
          } satisfies GeneratedPage;
        }),
      );
      return versions.filter((page) => page !== null);
    }),
  );
  return pages.flat();
}

/** The English list with another language's words, item by item, in the same order. */
function translate<T extends object>(items: T[], words: Array<Partial<T>>): T[] {
  return items.map((item, index) => ({ ...item, ...words[index] }));
}

const actions = [
  { label: 'Get started', href: '/getting-started/' },
  { label: 'Storybook', href: '/storybook/', variant: 'secondary' as const },
];

const features = [
  {
    title: 'Four themes',
    description:
      'Each theme is one CSS file that re-declares a dozen custom properties. Pick one above: the specimen re-themes in place.',
    icon: 'palette' as const,
  },
  {
    title: 'Light and dark',
    description: 'Every colour token is a light-dark() pair, so one attribute flips the whole tree.',
    icon: 'circle-half' as const,
  },
  {
    title: 'Primitives inside',
    description:
      'Field, Input and Checkbox are thin styled shells over headless primitives. Keep the behaviour, drop the styles.',
    icon: 'stack' as const,
  },
  {
    title: 'Keyboard first',
    description:
      'Tab to Preview and open it: focus stays inside, Escape closes, focus comes back. WAI-ARIA Authoring Practices throughout.',
    icon: 'wheelchair' as const,
  },
  {
    title: 'Live readout',
    description: 'Read back from the browser: the colour and radius the active theme resolved to.',
    icon: 'gauge' as const,
  },
  {
    title: 'Read by agents',
    description: 'A metadata file per component feeds these docs, the registry, llms.txt and the MCP server.',
    icon: 'robot' as const,
  },
];

const specs = [
  { label: 'Components', value: '12' },
  { label: 'Themes', value: '4' },
  { label: 'Runtime dependencies', value: '1' },
  { label: 'React', value: '19' },
  { label: 'Cascade layers', value: '5' },
  { label: 'Licence', value: 'MIT' },
];

const nav = [
  { label: 'Docs', href: '/getting-started/' },
  { label: 'Components', href: '/components/button/' },
  { label: 'Storybook', href: '/storybook/' },
];

export default {
  project: 'ui',
  title: 'nothing ui',
  tagline: 'Accessible React components whose whole look lives in one CSS file.',
  seo: {
    title: 'nothing ui — accessible React components, one CSS file',
    description:
      'Accessible React components whose whole look lives in one CSS file: primitives, components and themes you restyle with CSS custom properties.',
  },
  repo: 'getnothing/ui',
  version: { from: 'package.json' },
  contentDir: 'docs/site',
  home: {
    install: 'pnpm add @getnothing/ui',
    actions,
    demo: 'docs/site/_demo.tsx',
    features,
    specs,
  },
  nav,
  locales: ['en', 'fr', 'es'],
  translations: {
    fr: {
      tagline:
        'Des composants React accessibles dont tout le style tient dans un seul fichier CSS. Primitives, composants et thèmes.',
      seo: {
        title: 'nothing ui — composants React accessibles, un fichier CSS',
      },
      nav: translate(nav, [{ label: 'Documentation' }, { label: 'Composants' }, { label: 'Storybook' }]),
      home: {
        actions: translate(actions, [{ label: 'Bien démarrer' }, { label: 'Storybook' }]),
        features: translate(features, [
          {
            title: 'Quatre thèmes',
            description:
              'Chaque thème est un fichier CSS qui redéclare une douzaine de propriétés personnalisées. Choisissez-en un ci-dessus : le spécimen change de thème sur place.',
          },
          {
            title: 'Clair et sombre',
            description:
              'Chaque token de couleur est une paire light-dark(), si bien qu’un seul attribut bascule tout l’arbre.',
          },
          {
            title: 'Primitives incluses',
            description:
              'Field, Input et Checkbox sont de fines coques stylées autour de primitives sans style. Gardez le comportement, retirez les styles.',
          },
          {
            title: 'Le clavier d’abord',
            description:
              'Allez sur Preview avec Tab et ouvrez-le : le focus reste à l’intérieur, Échap ferme, le focus revient. Les WAI-ARIA Authoring Practices partout.',
          },
          {
            title: 'Relevé en direct',
            description: 'Lu dans le navigateur : la couleur et le rayon que le thème actif a résolus.',
          },
          {
            title: 'Lu par les agents',
            description:
              'Un fichier de métadonnées par composant alimente cette documentation, le registre, llms.txt et le serveur MCP.',
          },
        ]),
        specs: translate(specs, [
          { label: 'Composants' },
          { label: 'Thèmes' },
          { label: 'Dépendances à l’exécution' },
          { label: 'React' },
          { label: 'Couches de cascade' },
          { label: 'Licence' },
        ]),
      },
    },
    es: {
      tagline:
        'Componentes de React accesibles cuyo aspecto entero vive en un solo archivo CSS. Primitivas, componentes y temas.',
      seo: {
        title: 'nothing ui — componentes React accesibles, un archivo CSS',
      },
      nav: translate(nav, [{ label: 'Documentación' }, { label: 'Componentes' }, { label: 'Storybook' }]),
      home: {
        actions: translate(actions, [{ label: 'Empezar' }, { label: 'Storybook' }]),
        features: translate(features, [
          {
            title: 'Cuatro temas',
            description:
              'Cada tema es un archivo CSS que vuelve a declarar una docena de propiedades personalizadas. Elige uno arriba: la muestra cambia de tema al momento.',
          },
          {
            title: 'Claro y oscuro',
            description: 'Cada token de color es un par light-dark(), así que un solo atributo cambia todo el árbol.',
          },
          {
            title: 'Primitivas dentro',
            description:
              'Field, Input y Checkbox son finas capas con estilo sobre primitivas sin estilos. Quédate con el comportamiento y quita los estilos.',
          },
          {
            title: 'Teclado primero',
            description:
              'Llega a Preview con Tab y ábrelo: el foco se queda dentro, Escape cierra y el foco vuelve. WAI-ARIA Authoring Practices en todo.',
          },
          {
            title: 'Lectura en vivo',
            description: 'Leído del navegador: el color y el radio que resolvió el tema activo.',
          },
          {
            title: 'Leído por agentes',
            description:
              'Un archivo de metadatos por componente alimenta esta documentación, el registro, llms.txt y el servidor MCP.',
          },
        ]),
        specs: translate(specs, [
          { label: 'Componentes' },
          { label: 'Temas' },
          { label: 'Dependencias en tiempo de ejecución' },
          { label: 'React' },
          { label: 'Capas de cascada' },
          { label: 'Licencia' },
        ]),
      },
    },
  },
  changelog: 'CHANGELOG.md',
  llms: false,
  static: [
    { from: 'registry/dist/public', to: '.' },
    { from: '../../apps/storybook/storybook-static', to: 'storybook' },
    // The full size report (every component, entry point and CSS file), for tools and the README link.
    ...(existsSync(new URL(`./${SIZE}`, import.meta.url)) ? [{ from: SIZE, to: 'size.json' }] : []),
  ],
  pages: ({ root, highlight, locales, defaultLocale }) => componentPages(root, highlight, locales, defaultLocale),
} satisfies DocsConfig;
