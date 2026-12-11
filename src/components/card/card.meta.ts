import type { ComponentMeta } from '../../meta/types.ts';

const asChild = (description = 'Render the single child element instead.') => ({
  name: 'asChild',
  type: 'boolean',
  default: 'false',
  description,
});

export const meta: ComponentMeta = {
  name: 'Card',
  slug: 'card',
  category: 'data-display',
  status: 'stable',
  since: '0.12.0',
  description:
    'A surface for the content and actions about one subject. Server-safe parts, each with `asChild`; three variants, three sizes. `CardLink` makes the whole card clickable without nesting interactive elements.',
  whenToUse: [
    'One item of a collection (a project, a plan) with a summary and its actions, or a settings section.',
    'A clickable summary leading to a detail page: one `CardLink` in the title.',
  ],
  whenNotToUse: [
    'Page layout: cards in cards, or every section boxed, flatten the hierarchy. Use spacing and headings.',
    'Rows of comparable data: use a table or a list.',
  ],
  parts: [
    {
      name: 'Card',
      element: 'div',
      description: 'The surface. Holds the focus ring of its `CardLink`.',
      props: [
        {
          name: 'variant',
          type: "'outline' | 'elevated' | 'filled'",
          default: "'outline'",
          description: 'Border, border and shadow, or tinted fill.',
        },
        { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Padding, gap and title size.' },
        asChild('Render the single child instead: `<article>`, `<section>`, `<li>`.'),
      ],
      dataAttributes: [
        { name: 'data-variant', values: 'outline | elevated | filled', description: 'Current variant.' },
        { name: 'data-size', values: 'sm | md | lg', description: 'Current size.' },
      ],
    },
    {
      name: 'CardHeader',
      element: 'div',
      description: 'Groups the title and the description.',
      props: [asChild()],
    },
    {
      name: 'CardTitle',
      element: 'h3',
      description: 'The heading.',
      props: [asChild('Render the single child instead: another heading level.')],
    },
    {
      name: 'CardDescription',
      element: 'p',
      description: 'Muted text under the title.',
      props: [asChild()],
    },
    {
      name: 'CardContent',
      element: 'div',
      description: 'The main content.',
      props: [asChild()],
    },
    {
      name: 'CardFooter',
      element: 'div',
      description: 'Actions in a wrapping row, pushed to the bottom of a stretched card.',
      props: [asChild()],
    },
    {
      name: 'CardLink',
      element: 'a',
      description: 'The one link of an interactive card, inside `CardTitle`. Its hit area stretches over the card.',
      props: [asChild("Render the single child instead: a router's link.")],
    },
  ],
  examples: [
    {
      title: 'Card',
      code: `<Card>
  <CardHeader>
    <CardTitle>Team plan</CardTitle>
    <CardDescription>Five seats, shared projects and priority support.</CardDescription>
  </CardHeader>
  <CardContent>
    <p>$49 per month, billed yearly.</p>
  </CardContent>
  <CardFooter>
    <Button>Upgrade</Button>
    <Button variant="ghost" tone="neutral">Compare plans</Button>
  </CardFooter>
</Card>`,
    },
    {
      title: 'Interactive card',
      code: `<Card asChild variant="elevated">
  <article>
    <CardHeader>
      <CardTitle>
        <CardLink href="/projects/atlas">Atlas</CardLink>
      </CardTitle>
      <CardDescription>Design system migration, 12 open tasks.</CardDescription>
    </CardHeader>
    <CardFooter>
      <Badge tone="success" dot>On track</Badge>
      <Button size="sm" variant="ghost" tone="neutral">Archive</Button>
    </CardFooter>
  </article>
</Card>`,
    },
    {
      title: 'Heading level and router link',
      code: `<Card size="sm">
  <CardHeader>
    <CardTitle asChild>
      <h2>
        <CardLink asChild>
          <a href="/settings/billing">Billing</a>
        </CardLink>
      </h2>
    </CardTitle>
    <CardDescription>Invoices and payment methods.</CardDescription>
  </CardHeader>
</Card>`,
    },
  ],
  accessibility: {
    keyboard: [
      { keys: 'Tab', description: 'Moves to the `CardLink` (ring around the card), then to the other actions.' },
    ],
    notes: [
      'A `<div>` with no role: use `asChild` with `<article>`, `<section>` or `<li>` for a landmark or a list item.',
      '`CardTitle` is an `<h3>`; change the level with `asChild` to fit the outline.',
      'Interactive card: a real link in the title, stretched by a pseudo-element. Its name stays the title, and no interactive element is nested in a link. Never wrap the card in a link.',
      'Other actions are lifted above the hit area and keep their own target and tab stop.',
      'The hit area covers the text, which cannot be selected with the pointer.',
      'Forced colors: `CanvasText` border, `LinkText` link.',
    ],
  },
  tokens: [
    { name: '--nt-card-bg', description: 'Background.' },
    { name: '--nt-card-fg', description: 'Text colour.' },
    { name: '--nt-card-border-color', description: 'Border colour.' },
    { name: '--nt-card-border-width', description: 'Border width.' },
    { name: '--nt-card-radius', description: 'Corner radius.' },
    { name: '--nt-card-shadow', description: 'Resting shadow.' },
    { name: '--nt-card-padding', description: 'Inner padding.' },
    { name: '--nt-card-gap', description: 'Space between parts.' },
    { name: '--nt-card-header-gap', description: 'Title to description space.' },
    { name: '--nt-card-title-size', description: 'Title size.' },
    { name: '--nt-card-title-weight', description: 'Title weight.' },
    { name: '--nt-card-description-color', description: 'Description colour.' },
    { name: '--nt-card-description-size', description: 'Description size.' },
    { name: '--nt-card-hover-border-color', description: 'Interactive card border on hover.' },
    { name: '--nt-card-hover-shadow', description: 'Interactive card shadow on hover.' },
  ],
  dependencies: { primitives: ['slot'], components: [], npm: [] },
};
