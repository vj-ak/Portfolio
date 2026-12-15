import { describe, expect, it } from 'vitest';
import { SLUG_MAX_LENGTH, slugProblem, toSlug } from '@/lib/studio/slug';

describe('toSlug', () => {
  it.each([
    ['Hello, World!', 'hello-world'],
    ['Crème Brûlée à la carte', 'creme-brulee-a-la-carte'],
    ['Rock & Roll', 'rock-and-roll'],
    ['R&D', 'r-and-d'],
    ['  --Spaces & dashes--  ', 'spaces-and-dashes'],
    ['ﬁnal ＡＰＩ v2.0', 'final-api-v2-0'],
    ['日本語', ''],
  ])('%j becomes %j', (input, slug) => {
    expect(toSlug(input)).toBe(slug);
  });

  it('caps the length without leaving a trailing hyphen', () => {
    expect(toSlug(`${'a'.repeat(SLUG_MAX_LENGTH - 1)} tail`)).toBe('a'.repeat(SLUG_MAX_LENGTH - 1));
    const long = toSlug('word '.repeat(60));
    expect(long.length).toBeLessThanOrEqual(SLUG_MAX_LENGTH);
    expect(long).not.toMatch(/-$/);
  });

  it('produces slugs that slugProblem accepts', () => {
    for (const title of ['Hello, World!', 'Ünïcödé — “quotes” & more', 'C++ / C# in 2025', '--a--b--', 'word '.repeat(60)]) {
      expect(slugProblem(toSlug(title))).toBeNull();
    }
  });
});

describe('slugProblem', () => {
  it('accepts valid slugs up to the maximum length', () => {
    expect(slugProblem('designing-rbac')).toBeNull();
    expect(slugProblem('v2')).toBeNull();
    expect(slugProblem('series-part-1')).toBeNull();
    expect(slugProblem('a'.repeat(SLUG_MAX_LENGTH))).toBeNull();
  });

  it('asks for a slug when it is empty', () => {
    expect(slugProblem('')).toMatch(/add a slug/i);
  });

  it('rejects a slug over the maximum length before checking its pattern', () => {
    expect(slugProblem('a'.repeat(SLUG_MAX_LENGTH + 1))).toContain(String(SLUG_MAX_LENGTH));
    expect(slugProblem('A'.repeat(SLUG_MAX_LENGTH + 1))).toContain(String(SLUG_MAX_LENGTH));
  });

  it.each(['Hello', 'hello world', 'a--b', '-a', 'a-', 'a_b', 'café'])('rejects the malformed slug %j', (slug) => {
    expect(slugProblem(slug)).toMatch(/lowercase/i);
  });

  it.each(['series', 'admin'])('rejects the reserved word %j', (slug) => {
    expect(slugProblem(slug)).toMatch(/reserved/i);
  });
});
