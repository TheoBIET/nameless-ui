import type { IconPath } from '../src/types.ts';

/** The pinned Phosphor release contains only self-closing paths. Fail closed on changes. */
export function parseSvg(svg: string): IconPath[] {
  const body =
    /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 256 256" fill="currentColor">([\s\S]*)<\/svg>\s*$/.exec(
      svg,
    )?.[1];
  if (body === undefined) throw new Error('Unsupported SVG root');
  const paths: IconPath[] = [];
  const remainder = body.replace(
    /<path d="([MmZzLlHhVvCcSsQqTtAa\d.,+\s-]+)"(?: opacity="(0\.2)")?\s*\/>/g,
    (_match: string, d: string, opacity: string | undefined) => {
      paths.push(opacity ? { d, secondary: true } : { d });
      return '';
    },
  );
  if (remainder.trim() || !paths.length) throw new Error('Unsupported or empty SVG geometry');
  return paths;
}
