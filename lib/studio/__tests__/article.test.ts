import { describe, expect, it } from 'vitest';
import type { PostSnapshot } from '@/lib/post-types';
import { docFromSnapshot, EMPTY_DOC, normalizeSnapshot, sameDoc } from '@/lib/studio/article';

// The shape revisions and autosaves were stored in before the Studio redesign.
const OLD_SNAPSHOT = {
  title: 'Three-VPS architecture',
  slug: 'three-vps-architecture',
  excerpt: 'Why the site runs on three small servers.',
  content: '<p>Body</p>',
  image: '/assets/blogs/three-vps-architecture.webp',
  tags: ['infra', 'ops'],
  status: 'scheduled',
  pinned: true,
  categoryId: 3,
  scheduledFor: '2026-01-05T09:00:00.000Z',
  seoTitle: 'Three-VPS architecture',
  seoDescription: 'How the site is split across three servers.',
  ogImage: '/og/three-vps.png',
};

describe('normalizeSnapshot', () => {
  it('keeps every field of a pre-Studio snapshot and fills the newer ones with defaults', () => {
    expect(normalizeSnapshot(OLD_SNAPSHOT)).toEqual({ ...EMPTY_DOC, ...OLD_SNAPSHOT });
  });

  it('returns a blank draft for missing or non-object input', () => {
    const blank = { ...EMPTY_DOC, status: 'draft', scheduledFor: null };
    for (const raw of [null, undefined, 'snapshot', 42, []]) {
      expect(normalizeSnapshot(raw)).toEqual(blank);
    }
  });

  it('replaces invalid enum values with defaults and keeps valid ones', () => {
    expect(
      normalizeSnapshot({ contentType: 'listicle', difficulty: 'expert', twitterCard: 'player', status: 'pending' }),
    ).toMatchObject({ contentType: 'technical-article', difficulty: null, twitterCard: 'summary_large_image', status: 'draft' });
    expect(
      normalizeSnapshot({ contentType: 'tutorial', difficulty: 'advanced', twitterCard: 'summary', status: 'in_review' }),
    ).toMatchObject({ contentType: 'tutorial', difficulty: 'advanced', twitterCard: 'summary', status: 'in_review' });
  });

  it('drops malformed field values', () => {
    const snapshot = normalizeSnapshot({
      title: 42,
      tags: ['ok', 7, null, 'fine'],
      categoryId: '3',
      seriesId: 0,
      seriesPosition: 1.5,
      pinned: 'true',
      noIndex: 1,
      language: '',
      secondaryKeywords: 'not-a-list',
      scheduledFor: '',
      references: [{ title: 'RFC 9110', url: 'https://example.com', extra: true }, null, 'x', { url: 5 }],
    });
    expect(snapshot).toMatchObject({
      title: '',
      tags: ['ok', 'fine'],
      categoryId: null,
      seriesId: null,
      seriesPosition: null,
      pinned: false,
      noIndex: false,
      language: 'en',
      secondaryKeywords: [],
      scheduledFor: null,
    });
    expect(snapshot.references).toEqual([
      { title: 'RFC 9110', url: 'https://example.com', description: '' },
      { title: '', url: '', description: '' },
    ]);
  });

  it('leaves a current snapshot unchanged', () => {
    const current: PostSnapshot = {
      ...EMPTY_DOC,
      title: 'Case study',
      slug: 'case-study',
      tags: ['ops'],
      seriesId: 2,
      seriesPosition: 1,
      contentType: 'case-study',
      difficulty: 'beginner',
      language: 'de',
      references: [{ title: 'Spec', url: 'https://example.com/spec', description: 'The spec.' }],
      focusKeyword: 'case study',
      noFollow: true,
      twitterCard: 'summary',
      status: 'published',
      scheduledFor: null,
    };
    expect(normalizeSnapshot(current)).toEqual(current);
  });
});

describe('docFromSnapshot', () => {
  it('returns the editable document without the workflow fields', () => {
    const doc = docFromSnapshot(normalizeSnapshot(OLD_SNAPSHOT));
    expect(doc).not.toHaveProperty('status');
    expect(doc).not.toHaveProperty('scheduledFor');
    expect(doc).toMatchObject({ title: OLD_SNAPSHOT.title, slug: OLD_SNAPSHOT.slug, tags: OLD_SNAPSHOT.tags });
  });
});

describe('sameDoc', () => {
  it('treats equal documents as the same, including a normalised blank snapshot', () => {
    expect(sameDoc(EMPTY_DOC, structuredClone(EMPTY_DOC))).toBe(true);
    expect(sameDoc(docFromSnapshot(normalizeSnapshot(null)), EMPTY_DOC)).toBe(true);
  });

  it('ignores the order fields were built in', () => {
    const reversed = Object.fromEntries(Object.entries(EMPTY_DOC).reverse()) as typeof EMPTY_DOC;
    const ref = { title: 'x', url: 'y', description: '' };
    expect(sameDoc(reversed, EMPTY_DOC)).toBe(true);
    expect(sameDoc({ ...EMPTY_DOC, references: [ref] }, { ...EMPTY_DOC, references: [{ description: '', url: 'y', title: 'x' }] })).toBe(true);
  });

  it('detects a change to any field, including inside lists', () => {
    const base = { ...EMPTY_DOC, tags: ['a', 'b'], references: [{ title: 'x', url: 'y', description: '' }] };
    expect(sameDoc(base, { ...base, title: 'Changed' })).toBe(false);
    expect(sameDoc(base, { ...base, noIndex: true })).toBe(false);
    expect(sameDoc(base, { ...base, categoryId: 1 })).toBe(false);
    expect(sameDoc(base, { ...base, tags: ['b', 'a'] })).toBe(false);
    expect(sameDoc(base, { ...base, references: [{ title: 'x', url: 'z', description: '' }] })).toBe(false);
  });
});
