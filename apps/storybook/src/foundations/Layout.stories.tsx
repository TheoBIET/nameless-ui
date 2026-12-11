import type { Meta, StoryObj } from '@storybook/react-vite';

import { byCategory, byPrefix } from './tokens.ts';
import { Section, TokenLabel, grid } from './TokenTable.tsx';

const meta = { title: 'Tokens/Spacing & Radius & Shadows' } satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

export const Spacing: Story = {
  render: () => (
    <Section title="Spacing (scales with --nl-density)">
      {byPrefix('spacing', 'space-').map((token) => (
        <div
          key={token.name}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--nl-space-4)',
            marginBlockEnd: 'var(--nl-space-1)',
          }}
        >
          <code style={{ width: '9rem', fontSize: 'var(--nl-text-xs)' }}>{token.cssVar}</code>
          <div
            aria-hidden="true"
            style={{ width: `var(${token.cssVar})`, height: '0.75rem', background: 'var(--nl-primary)' }}
          />
        </div>
      ))}
    </Section>
  ),
};

export const Radius: Story = {
  render: () => (
    <Section title="Radius">
      <div style={grid('9rem')}>
        {byPrefix('radius', 'radius-').map((token) => (
          <div key={token.name}>
            <div
              aria-hidden="true"
              style={{
                height: '4rem',
                background: 'var(--nl-surface-raised, var(--nl-surface))',
                border: 'var(--nl-border-width) solid var(--nl-border-strong, var(--nl-border))',
                borderRadius: `var(${token.cssVar})`,
                marginBlockEnd: 'var(--nl-space-1-5)',
              }}
            />
            <TokenLabel token={token} />
          </div>
        ))}
      </div>
    </Section>
  ),
};

export const Shadows: Story = {
  render: () => (
    <Section title="Shadows">
      <div style={grid('10rem')}>
        {byCategory('shadow')
          .filter((token) => token.name.startsWith('shadow-') && token.name !== 'shadow-color')
          .map((token) => (
            <div key={token.name}>
              <div
                aria-hidden="true"
                style={{
                  height: '4rem',
                  background: 'var(--nl-surface)',
                  borderRadius: 'var(--nl-radius-md)',
                  boxShadow: `var(${token.cssVar})`,
                  marginBlockEnd: 'var(--nl-space-2)',
                }}
              />
              <TokenLabel token={token} />
            </div>
          ))}
      </div>
    </Section>
  ),
};
