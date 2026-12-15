import { describe, expect, it } from 'vitest';
import type { ArticleDoc } from '@/lib/post-types';
import { EMPTY_DOC } from '@/lib/studio/article';
import { blockingChecks, runChecks, type Check } from '@/lib/studio/checks';
import { slugProblem } from '@/lib/studio/slug';

const OPENING = `<p>${'Role based access control keeps permissions explicit and auditable. '.repeat(10).trim()}</p>`;
const BODY = `<h2>Overview</h2>${OPENING}<h3>Roles</h3><p>Admins, editors and authors each get a fixed set of capabilities.</p>`;

/** An article that passes every check; each test changes only what it exercises. */
function makeDoc(overrides: Partial<ArticleDoc> = {}): ArticleDoc {
  return {
    ...EMPTY_DOC,
    title: 'Designing role-based access control',
    slug: 'designing-rbac',
    excerpt: 'How to model roles and capabilities for a small editorial team without overbuilding it.',
    content: BODY,
    image: '/assets/blogs/designing-rbac.webp',
    seoTitle: 'Designing RBAC for small teams',
    seoDescription: 'A practical guide to modelling roles, capabilities and audit trails for a small editorial team.',
    ...overrides,
  };
}

const ids = (checks: Check[]) => checks.map((c) => c.id);
const find = (checks: Check[], id: string) => checks.find((c) => c.id === id);
const paragraphOf = (words: number) => `<p>${'word '.repeat(words)}</p>`;

it('passes a complete article with no checks', () => {
  expect(runChecks(makeDoc(), { slugTaken: false, publishedSlugs: new Set(), categoryIds: new Set([1]) })).toEqual([]);
});

describe('publishing checks', () => {
  it('requires a title of at most 250 characters', () => {
    expect(find(runChecks(makeDoc({ title: '   ' })), 'title-missing')).toMatchObject({
      severity: 'error',
      target: { kind: 'field', field: 'title' },
    });
    expect(ids(runChecks(makeDoc({ title: 'x'.repeat(250) })))).not.toContain('title-long');
    expect(find(runChecks(makeDoc({ title: 'x'.repeat(251) })), 'title-long')?.severity).toBe('error');
  });

  it('blocks an unusable slug with the reason slugProblem gives', () => {
    expect(find(runChecks(makeDoc({ slug: 'series' })), 'slug-invalid')).toMatchObject({
      severity: 'error',
      message: slugProblem('series'),
      target: { kind: 'field', field: 'slug' },
    });
  });

  it('reports a taken slug only when the slug is otherwise valid', () => {
    expect(find(runChecks(makeDoc(), { slugTaken: true }), 'slug-taken')?.severity).toBe('error');
    const invalid = ids(runChecks(makeDoc({ slug: 'Bad Slug' }), { slugTaken: true }));
    expect(invalid).toContain('slug-invalid');
    expect(invalid).not.toContain('slug-taken');
  });

  it('blocks an unknown content type', () => {
    const doc = makeDoc({ contentType: 'listicle' as ArticleDoc['contentType'] });
    expect(find(runChecks(doc), 'content-type')?.severity).toBe('error');
  });

  it('checks the category only against the ids it is given', () => {
    const doc = makeDoc({ categoryId: 9 });
    expect(ids(runChecks(doc))).not.toContain('category-missing');
    expect(ids(runChecks(doc, { categoryIds: new Set([9]) }))).not.toContain('category-missing');
    expect(find(runChecks(doc, { categoryIds: new Set([1, 2]) }), 'category-missing')?.severity).toBe('error');
  });

  it('blocks empty content but only warns about thin content', () => {
    expect(find(runChecks(makeDoc({ content: '<p></p>' })), 'content-empty')).toMatchObject({
      severity: 'error',
      target: { kind: 'field', field: 'content' },
    });

    const imageOnly = runChecks(makeDoc({ content: '<img src="/chart.png" alt="Chart">' }));
    expect(ids(imageOnly)).not.toContain('content-empty');
    expect(find(imageOnly, 'content-thin')?.severity).toBe('warning');

    expect(find(runChecks(makeDoc({ content: paragraphOf(79) })), 'content-thin')?.message).toContain('79 words');
    expect(ids(runChecks(makeDoc({ content: paragraphOf(80) })))).not.toContain('content-thin');
  });

  it('blocks an empty heading and targets its index', () => {
    const checks = runChecks(makeDoc({ content: `${BODY}<h2>Next</h2><p>More.</p><h2> &nbsp; </h2>` }));
    expect(find(checks, 'heading-empty-3')).toMatchObject({ severity: 'error', target: { kind: 'heading', index: 3 } });
    expect(ids(blockingChecks(checks))).toEqual(['heading-empty-3']);
  });

  it('makes a missing cover an error only when the policy requires one', () => {
    const doc = makeDoc({ image: '' });
    expect(find(runChecks(doc), 'cover-missing')?.severity).toBe('warning');

    const strict = runChecks(doc, { policy: { requireCover: true, requireExcerpt: false } });
    expect(find(strict, 'cover-missing')).toMatchObject({ severity: 'error', target: { kind: 'field', field: 'image' } });
    expect(ids(blockingChecks(strict))).toEqual(['cover-missing']);
  });

  it('requires an excerpt only when the policy says so', () => {
    const doc = makeDoc({ excerpt: ' ' });
    expect(ids(runChecks(doc))).not.toContain('excerpt-missing');
    const strict = runChecks(doc, { policy: { requireCover: false, requireExcerpt: true } });
    expect(find(strict, 'excerpt-missing')?.severity).toBe('error');
  });

  describe('links', () => {
    const withLinks = (...hrefs: string[]) =>
      makeDoc({ content: `${BODY}<p>${hrefs.map((href, i) => `<a href="${href}">link ${i}</a>`).join(' ')}</p>` });

    it('warns about links to unpublished articles only when the published slugs are known', () => {
      const doc = withLinks('/writing/unreleased');
      expect(ids(runChecks(doc))).not.toContain('link-broken-0');
      expect(ids(runChecks(doc, { publishedSlugs: new Set(['unreleased']) }))).not.toContain('link-broken-0');

      const checks = runChecks(doc, { publishedSlugs: new Set(['other']) });
      expect(find(checks, 'link-broken-0')).toMatchObject({ severity: 'warning', target: { kind: 'link', index: 0 } });
      expect(blockingChecks(checks)).toEqual([]);
    });

    it('treats absolute site URLs as internal and skips other hosts and the article itself', () => {
      const doc = withLinks(
        'https://www.vijayakash.com/writing/unreleased/?ref=feed#part-2',
        'https://example.com/writing/unreleased',
        '/writing/designing-rbac',
        '/writing/live',
      );
      const broken = runChecks(doc, { publishedSlugs: new Set(['live']) }).filter((c) => c.id.startsWith('link-broken'));
      expect(broken.map((c) => c.target)).toEqual([{ kind: 'link', index: 0 }]);
    });

    it('warns about a link with no address', () => {
      expect(find(runChecks(withLinks('/writing/live', '  ')), 'link-empty-1')).toMatchObject({
        severity: 'warning',
        target: { kind: 'link', index: 1 },
      });
    });
  });
});

describe('SEO checks', () => {
  const headingChecks = (content: string) =>
    runChecks(makeDoc({ content })).filter((c) => c.target.kind === 'heading');

  it('judges heading hierarchy relative to the top heading level', () => {
    expect(headingChecks('<h3>A</h3><h4>B</h4><h5>C</h5><h3>D</h3>')).toEqual([]);
    expect(headingChecks('<h1>A</h1><h3>B</h3>')).toEqual([
      expect.objectContaining({
        id: 'heading-skip-1',
        severity: 'warning',
        message: expect.stringContaining('H2 to H4'),
        target: { kind: 'heading', index: 1 },
      }),
    ]);
  });

  it('allows climbing back up but warns when a level is skipped going down', () => {
    expect(headingChecks('<h2>A</h2><h3>B</h3><h4>C</h4><h2>D</h2><h4>E</h4>')).toEqual([
      expect.objectContaining({ id: 'heading-skip-4', target: { kind: 'heading', index: 4 } }),
    ]);
  });

  it('warns about images without alt text, targeting the image index', () => {
    const checks = runChecks(makeDoc({ content: `${BODY}<img src="/a.png" alt="Chart"><img src="/b.png" alt="  ">` }));
    expect(checks.filter((c) => c.target.kind === 'image')).toEqual([
      expect.objectContaining({ id: 'image-alt-1', severity: 'warning', target: { kind: 'image', index: 1 } }),
    ]);
  });

  it('falls back to the article title for search results and warns when it runs long', () => {
    const checks = runChecks(makeDoc({ seoTitle: '', title: 'A'.repeat(70) }));
    expect(find(checks, 'seo-title-missing')?.severity).toBe('warning');
    expect(find(checks, 'seo-title-long')?.message).toContain('70');
  });

  it('falls back to the excerpt for the description and checks its length', () => {
    expect(ids(runChecks(makeDoc({ seoDescription: '' })))).not.toContain('meta-missing');
    expect(ids(runChecks(makeDoc({ seoDescription: '' })))).not.toContain('meta-length');
    expect(find(runChecks(makeDoc({ seoDescription: '', excerpt: '' })), 'meta-missing')).toMatchObject({
      severity: 'warning',
      target: { kind: 'field', field: 'seoDescription' },
    });
    expect(ids(runChecks(makeDoc({ seoDescription: 'Too short.' })))).toContain('meta-length');
    expect(ids(runChecks(makeDoc({ seoDescription: 'x'.repeat(161) })))).toContain('meta-length');
  });

  describe('focus keyword', () => {
    const placed: Partial<ArticleDoc> = {
      focusKeyword: 'Access Control',
      title: 'Access control for small teams',
      seoTitle: '',
      slug: 'access-control-for-small-teams',
      seoDescription: 'A practical guide to access control: roles, capabilities and audit trails for a small team.',
    };
    const keywordCheck = (overrides: Partial<ArticleDoc>) =>
      find(runChecks(makeDoc(overrides)), 'keyword-placement');

    it('is satisfied when the keyword is in the title, description, slug and opening paragraph', () => {
      expect(keywordCheck(placed)).toBeUndefined();
    });

    it('lists every place the keyword is missing', () => {
      const check = keywordCheck({ focusKeyword: '  Kubernetes ' });
      expect(check).toMatchObject({ severity: 'warning', target: { kind: 'field', field: 'focusKeyword' } });
      expect(check?.message).toContain('“Kubernetes”');
      expect(check?.message).toMatch(/missing from the title, description, slug and opening paragraph\.$/);
    });

    it('names only the places that are missing it', () => {
      expect(keywordCheck({ ...placed, slug: 'rbac-for-small-teams' })?.message).toMatch(/missing from the slug\.$/);
      expect(keywordCheck({ ...placed, content: `<p>An opening that never names it.</p>${BODY}` })?.message).toMatch(
        /missing from the opening paragraph\.$/,
      );
      expect(keywordCheck({ ...placed, title: 'RBAC for small teams', slug: 'rbac-for-small-teams' })?.message).toMatch(
        /missing from the title and slug\.$/,
      );
    });
  });

  it.each(['/writing/designing-rbac', 'vijayakash.com/writing/x', 'ftp://example.com/post', 'javascript:alert(1)'])(
    'blocks the canonical URL %j',
    (canonicalUrl) => {
      expect(find(runChecks(makeDoc({ canonicalUrl })), 'canonical-invalid')).toMatchObject({
        severity: 'error',
        target: { kind: 'field', field: 'canonicalUrl' },
      });
    },
  );

  it('accepts a full http(s) canonical URL or none', () => {
    for (const canonicalUrl of ['https://example.com/post', 'http://example.com', '  ']) {
      expect(ids(runChecks(makeDoc({ canonicalUrl })))).not.toContain('canonical-invalid');
    }
  });

  it('warns, without blocking, when the article is hidden from search engines', () => {
    const checks = runChecks(makeDoc({ noIndex: true }));
    expect(find(checks, 'noindex')).toMatchObject({ severity: 'warning', target: { kind: 'field', field: 'noIndex' } });
    expect(blockingChecks(checks)).toEqual([]);
  });

  it('wants a social image only when there is neither an OG image nor a cover', () => {
    expect(ids(runChecks(makeDoc({ image: '' })))).toContain('social-image');
    expect(ids(runChecks(makeDoc({ image: '', ogImage: '/og.png' })))).not.toContain('social-image');
  });
});

describe('blockingChecks', () => {
  it('keeps only the errors', () => {
    const checks = runChecks(makeDoc({ title: '', noIndex: true, canonicalUrl: 'nope' }));
    expect(ids(checks)).toContain('noindex');
    expect(ids(blockingChecks(checks))).toEqual(['title-missing', 'canonical-invalid']);
  });
});
