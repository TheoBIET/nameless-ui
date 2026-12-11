import type { Meta, StoryObj } from '@storybook/react-vite';

import { byCategory } from './tokens.ts';
import { Section, TokenLabel, grid } from './TokenTable.tsx';

const meta = {
  title: 'Tokens/Colors',
  parameters: { docs: { description: { component: 'Every colour token, painted live with `var()`.' } } },
} satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

function Swatches({ tier }: { tier: 'foundation' | 'semantic' }) {
  const colors = byCategory('color').filter((token) => token.tier === tier);
  return (
    <div style={grid('11rem')}>
      {colors.map((token) => (
        <div key={token.name} title={token.description}>
          <div
            aria-hidden="true"
            style={{
              height: '3.5rem',
              background: `var(${token.cssVar})`,
              border: '1px solid var(--nt-border)',
              borderRadius: 'var(--nt-radius-md)',
              marginBlockEnd: 'var(--nt-space-1-5)',
            }}
          />
          <TokenLabel token={token} />
        </div>
      ))}
    </div>
  );
}

export const Foundation: Story = {
  render: () => (
    <Section title="Foundation colours">
      <Swatches tier="foundation" />
    </Section>
  ),
};

export const Semantic: Story = {
  render: () => (
    <Section title="Semantic colours">
      <Swatches tier="semantic" />
    </Section>
  ),
};
