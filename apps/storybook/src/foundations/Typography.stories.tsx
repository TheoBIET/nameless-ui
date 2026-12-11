import type { Meta, StoryObj } from '@storybook/react-vite';

import { byPrefix } from './tokens.ts';
import { Section, TokenLabel } from './TokenTable.tsx';

const meta = { title: 'Tokens/Typography' } satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

export const TypeScale: Story = {
  render: () => (
    <Section title="Type scale">
      {byPrefix('typography', 'text-').map((token) => (
        <div
          key={token.name}
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(10rem, 14rem) 1fr',
            alignItems: 'baseline',
            gap: 'var(--nl-space-4)',
            paddingBlock: 'var(--nl-space-2)',
            borderBlockEnd: '1px solid var(--nl-border)',
          }}
        >
          <TokenLabel token={token} />
          <div style={{ fontSize: `var(${token.cssVar})` }}>Sphinx of black quartz, judge my vow</div>
        </div>
      ))}
    </Section>
  ),
};

export const Families: Story = {
  render: () => (
    <Section title="Font families and weights">
      {[
        ['--nl-font-family', 'Body'],
        ['--nl-font-family-display', 'Display'],
        ['--nl-font-family-mono', 'Mono'],
      ].map(([variable, label]) => (
        <p key={variable} style={{ fontFamily: `var(${variable})`, fontSize: 'var(--nl-text-lg)', margin: 0 }}>
          {label}: Pack my box with five dozen liquor jugs <code>({variable})</code>
        </p>
      ))}
      {byPrefix('typography', 'weight-').map((token) => (
        <p key={token.name} style={{ fontWeight: `var(${token.cssVar})`, margin: 0 }}>
          {token.name}: The quick brown fox
        </p>
      ))}
    </Section>
  ),
};
