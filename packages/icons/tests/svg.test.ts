import { describe, expect, it } from 'vitest';

import { parseSvg } from '../scripts/svg.ts';

const wrap = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor">${body}</svg>`;
describe('strict source ingestion', () => {
  it('keeps path data and marks the duotone layer', () => {
    expect(parseSvg(wrap('<path d="M0,0L24,24Z" opacity="0.2"/>'))).toEqual([{ d: 'M0,0L24,24Z', secondary: true }]);
  });
  it.each([
    '',
    '<script/>',
    '<path id="collision" d="M0,0"/>',
    '<path d="M0,0" fill="red"/>',
    '<use href="#x"/>',
    '<path d="M0,0" opacity="0.5"/>',
  ])('rejects unsupported markup: %s', (body) => expect(() => parseSvg(wrap(body))).toThrow());
  it('rejects an unexpected grid', () => {
    expect(() => parseSvg(wrap('<path d="M0,0"/>').replace('256 256', '24 24'))).toThrow('Unsupported SVG root');
  });
});
