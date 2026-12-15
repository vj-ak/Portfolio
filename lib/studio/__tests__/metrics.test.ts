import { describe, expect, it } from 'vitest';
import { computeMetrics, countWords, readingMinutes } from '@/lib/studio/metrics';

describe('countWords', () => {
  it('counts whitespace-separated tokens that contain a letter or digit', () => {
    expect(countWords('')).toBe(0);
    expect(countWords(' \n\t ')).toBe(0);
    expect(countWords('  Hello,   world!\n')).toBe(2);
    expect(countWords('Wait — what ? 42 & more')).toBe(4);
  });

  it('counts accented and non-Latin words', () => {
    expect(countWords('Crème brûlée für alle')).toBe(4);
    expect(countWords('Привет мир')).toBe(2);
  });
});

describe('readingMinutes', () => {
  it('rounds up to whole minutes at 225 words per minute by default', () => {
    expect(readingMinutes(225)).toBe(1);
    expect(readingMinutes(226)).toBe(2);
    expect(readingMinutes(1000, 200)).toBe(5);
    expect(readingMinutes(1001, 200)).toBe(6);
  });

  it('never goes below one minute', () => {
    expect(readingMinutes(0)).toBe(1);
    expect(readingMinutes(1, 10_000)).toBe(1);
  });

  it.each([0, -120, Number.NaN, Number.POSITIVE_INFINITY])('falls back to the default speed for %s wpm', (wpm) => {
    expect(readingMinutes(451, wpm)).toBe(3);
  });
});

describe('computeMetrics', () => {
  it('measures the visible content', () => {
    const html =
      '<h2>Getting started</h2><p>Install the CLI &amp; run it.</p>' +
      '<figure><img src="/a.png" alt="Terminal"></figure>' +
      '<pre><code>npm run dev</code></pre>' +
      '<h3>Next steps</h3><p>Use <code>npm test</code> in CI.</p>';

    expect(computeMetrics(html)).toEqual({
      words: 17,
      characters: 'Getting started Install the CLI & run it. npm run dev Next steps Use npm test in CI.'.length,
      headings: 2,
      images: 1,
      codeBlocks: 1,
      readingTime: 1,
    });
  });

  it('reports zero counts and one minute for empty content', () => {
    expect(computeMetrics('')).toEqual({
      words: 0,
      characters: 0,
      headings: 0,
      images: 0,
      codeBlocks: 0,
      readingTime: 1,
    });
  });

  it('derives reading time from the configured speed, falling back when it is invalid', () => {
    const html = `<p>${'word '.repeat(500)}</p>`;
    expect(computeMetrics(html).readingTime).toBe(3);
    expect(computeMetrics(html, 100).readingTime).toBe(5);
    expect(computeMetrics(html, 0).readingTime).toBe(3);
  });
});
