import type { CSSProperties, ReactNode } from 'react';

import type { Token } from './tokens.ts';

const mono: CSSProperties = { fontFamily: 'var(--nl-font-family-mono)', fontSize: 'var(--nl-text-xs)' };

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={{ marginBlockEnd: 'var(--nl-space-8)' }}>
      <h2 style={{ fontSize: 'var(--nl-text-xl)', margin: '0 0 var(--nl-space-3)' }}>{title}</h2>
      {children}
    </section>
  );
}

/** One row of metadata under a visual sample: the CSS variable and its declared value. */
export function TokenLabel({ token }: { token: Token }) {
  return (
    <div>
      <code style={mono}>{token.cssVar}</code>
      <div style={{ ...mono, color: 'var(--nl-text-muted)', overflowWrap: 'anywhere' }}>{token.value}</div>
    </div>
  );
}

export const grid = (min: string): CSSProperties => ({
  display: 'grid',
  gridTemplateColumns: `repeat(auto-fill, minmax(${min}, 1fr))`,
  gap: 'var(--nl-space-4)',
});
