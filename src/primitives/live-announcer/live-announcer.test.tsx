import { render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { ANNOUNCER_ATTRIBUTE } from '../../utils/announce.ts';
import { LiveAnnouncer } from './live-announcer.tsx';

const containers = () => document.querySelectorAll(`[${ANNOUNCER_ATTRIBUTE}]`);

describe('LiveAnnouncer', () => {
  it('inserts the shared regions on mount, once, and keeps them after unmount', () => {
    for (const container of containers()) container.remove();
    const { container, unmount } = render(
      <>
        <LiveAnnouncer />
        <LiveAnnouncer />
      </>,
    );
    expect(container).toBeEmptyDOMElement();
    expect(containers()).toHaveLength(1);
    expect(containers()[0]!.querySelector('[aria-live="polite"]')).toBeEmptyDOMElement();
    expect(containers()[0]!.querySelector('[aria-live="assertive"]')).toBeEmptyDOMElement();
    unmount();
    expect(containers()).toHaveLength(1);
  });

  it('renders nothing on the server', () => {
    expect(renderToString(<LiveAnnouncer />)).toBe('');
  });
});
