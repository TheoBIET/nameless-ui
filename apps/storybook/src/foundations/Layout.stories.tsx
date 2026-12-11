import type { Meta, StoryObj } from '@storybook/react-vite';

import { byCategory, byPrefix } from './tokens.ts';
import { Section, TokenLabel, grid } from './TokenTable.tsx';

const meta = { title: 'Tokens/Spacing & Radius & Shadows' } satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

export const Spacing: Story = {
  render: () => (
    <Section title="Spacing (scales with --nt-density)">
      {byPrefix('spacing', 'space-').map((token) => (
        <div
          key={token.name}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--nt-space-4)',
            marginBlockEnd: 'var(--nt-space-1)',
          }}
        >
          <code style={{ width: '9rem', fontSize: 'var(--nt-text-xs)' }}>{token.cssVar}</code>
          <div
            aria-hidden="true"
            style={{ width: `var(${token.cssVar})`, height: '0.75rem', background: 'var(--nt-primary)' }}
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
                background: 'var(--nt-surface-raised, var(--nt-surface))',
                border: 'var(--nt-border-width) solid var(--nt-border-strong, var(--nt-border))',
                borderRadius: `var(${token.cssVar})`,
                marginBlockEnd: 'var(--nt-space-1-5)',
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
                  background: 'var(--nt-surface)',
                  borderRadius: 'var(--nt-radius-md)',
                  boxShadow: `var(${token.cssVar})`,
                  marginBlockEnd: 'var(--nt-space-2)',
                }}
              />
              <TokenLabel token={token} />
            </div>
          ))}
      </div>
    </Section>
  ),
};
