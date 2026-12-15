import { describe, expect, it } from 'vitest';
import { articleHeader, articleMeta, pageHeaderData, projectHeader, readPageHeader } from '@/lib/page-header';
import type { Post, WorkItem } from '@/lib/types';

const post: Post = {
  id: 1,
  slug: 'grounding-llms',
  title: 'Grounding LLMs',
  excerpt: '',
  date: 'Dec 23, 2025',
  isoDate: '2025-12-23',
  tags: ['Agentic AI', 'Software engineering'],
  image: '/media/cover.png',
  content: '',
  pinned: false,
  readingTime: 6,
};

/** A link as the browser sees it: the attributes `pageHeaderData` writes, read back through `dataset`. */
function link(attributes: Record<string, string>): HTMLElement {
  const dataset = Object.fromEntries(
    Object.entries(attributes).map(([name, value]) => [
      name.replace(/^data-/, '').replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase()),
      value,
    ]),
  );
  return { dataset } as unknown as HTMLElement;
}

describe('article meta', () => {
  it('lists what the article header shows, in its order', () => {
    expect(articleMeta(post)).toEqual([{ text: 'Dec 23, 2025' }, { text: '6 min read' }]);
    expect(
      articleMeta({ ...post, updatedDate: 'Aug 1, 2026', contentType: 'technical-article', difficulty: 'intermediate' }),
    ).toEqual([
      { text: 'Dec 23, 2025' },
      { text: '6 min read' },
      { text: 'Updated Aug 1, 2026' },
      { text: 'Technical article' },
      { text: 'Intermediate', label: 'Difficulty: ' },
    ]);
  });

  it('leaves out an update on the day of publication and a content type it does not know', () => {
    expect(articleMeta({ ...post, updatedDate: post.date, contentType: 'unknown-kind' })).toEqual([
      { text: 'Dec 23, 2025' },
      { text: '6 min read' },
    ]);
  });
});

describe('page header on a link', () => {
  it('survives the trip through data attributes', () => {
    const header = articleHeader({ ...post, subtitle: '  Why retrieval alone is not enough ' });
    expect(readPageHeader(link(pageHeaderData(header)))).toEqual({
      title: 'Grounding LLMs',
      lead: 'Why retrieval alone is not enough',
      meta: ['Dec 23, 2025', '6 min read'],
      tags: ['Agentic AI', 'Software engineering'],
      actions: undefined,
    });
  });

  it('keeps an empty list or lead, which still shapes the page, apart from one not known', () => {
    const project = { title: 'Pipeline', year: '2024', category: 'Data', role: '', summary: '' } as WorkItem;
    expect(readPageHeader(link(pageHeaderData(projectHeader(project))))).toEqual({
      title: 'Pipeline',
      lead: '',
      meta: ['2024', 'Data', ''],
      tags: undefined,
      actions: [],
    });
    expect(readPageHeader(link(pageHeaderData(articleHeader({ ...post, tags: [] }))))?.tags).toEqual([]);
  });

  it('reads a bare title, and nothing from a link without one or with malformed lists', () => {
    expect(readPageHeader(link({ 'data-page-title': '' }))).toEqual({
      title: '',
      lead: undefined,
      meta: undefined,
      tags: undefined,
      actions: undefined,
    });
    expect(readPageHeader(link({}))).toBeNull();
    expect(readPageHeader(link({ 'data-page-title': 'A', 'data-page-meta': '{oops', 'data-page-tags': '[1]' }))).toMatchObject({
      meta: undefined,
      tags: undefined,
    });
  });
});
