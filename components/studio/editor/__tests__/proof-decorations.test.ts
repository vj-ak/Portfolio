import { describe, expect, it } from 'vitest';
import { Node as TiptapNode, getSchema } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import type { Check } from '@/lib/studio/checks';
import { readHeadings, readImages, readLinks } from '@/lib/studio/html';
import { markLabel, proofTargets, readPassages } from '@/components/studio/editor/proof-decorations';

const Image = TiptapNode.create({
  name: 'image',
  group: 'block',
  atom: true,
  addAttributes: () => ({ src: { default: null }, alt: { default: null } }),
  parseHTML: () => [{ tag: 'img[src]' }],
  renderHTML: ({ HTMLAttributes }) => ['img', HTMLAttributes],
});

const schema = getSchema([StarterKit, Image]);

const text = (value: string, marks: { type: string; attrs?: Record<string, unknown> }[] = []) => ({ type: 'text', text: value, marks });
const link = (href: string) => ({ type: 'link', attrs: { href } });
const p = (...content: object[]) => ({ type: 'paragraph', content });
const h = (level: number, ...content: object[]) => ({ type: 'heading', attrs: { level }, content });
const img = (src: string) => ({ type: 'image', attrs: { src, alt: '' } });
const doc = (...content: object[]) => schema.nodeFromJSON({ type: 'doc', content });

function count(kind: 'heading' | 'image' | 'link', d: ReturnType<typeof doc>) {
  return readPassages(d).filter((p) => p.kind === kind).length;
}

describe('readPassages', () => {
  it('counts a link split by other formatting once, as its single anchor in the HTML', () => {
    const d = doc(p(text('one ', [link('/a')]), text('two', [link('/a'), { type: 'bold' }]), text(' three', [link('/a')])));
    const html = '<p><a href="/a">one <strong>two</strong> three</a></p>';
    expect(count('link', d)).toBe(1);
    expect(readLinks(html)).toHaveLength(1);
  });

  it('counts adjacent links to different places, and the same place split by plain text, separately', () => {
    const d = doc(
      p(text('a', [link('/a')]), text('b', [link('/b')])),
      p(text('c', [link('/c')]), text(' and '), text('again', [link('/c')])),
    );
    const html = '<p><a href="/a">a</a><a href="/b">b</a></p><p><a href="/c">c</a> and <a href="/c">again</a></p>';
    expect(count('link', d)).toBe(4);
    expect(readLinks(html)).toHaveLength(4);
  });

  it('numbers headings, images and links in document order, the way the checks do', () => {
    const d = doc(
      h(2, text('Intro')),
      img('/media/one.webp'),
      p(text('See '), text('docs', [link('https://example.com')])),
      h(3, text('Linked ', []), text('heading', [link('/writing/x')])),
      img('/media/two.webp'),
    );
    const html =
      '<h2>Intro</h2><img src="/media/one.webp"><p>See <a href="https://example.com">docs</a></p>' +
      '<h3>Linked <a href="/writing/x">heading</a></h3><img src="/media/two.webp">';
    const passages = readPassages(d);
    expect(passages.filter((x) => x.kind === 'heading').map((x) => x.index)).toEqual([0, 1]);
    expect(passages.filter((x) => x.kind === 'image').map((x) => x.index)).toEqual([0, 1]);
    expect(passages.filter((x) => x.kind === 'link').map((x) => x.index)).toEqual([0, 1]);
    expect(readHeadings(html)).toHaveLength(2);
    expect(readImages(html)).toHaveLength(2);
    expect(readLinks(html)).toHaveLength(2);
    // The second image really is the last block, so a mark for image 1 lands beside it.
    const lastImage = passages.filter((x) => x.kind === 'image')[1];
    expect(d.nodeAt(lastImage.from)?.attrs.src).toBe('/media/two.webp');
  });
});

describe('proofTargets', () => {
  const check = (id: string, severity: Check['severity'], target: Check['target']): Check => ({
    id,
    severity,
    group: 'seo',
    message: id,
    target,
  });

  it('keeps passage marks only, with a blocking mark outranking advice on the same passage', () => {
    const targets = proofTargets([
      check('alt', 'warning', { kind: 'image', index: 0 }),
      check('skip', 'warning', { kind: 'heading', index: 1 }),
      check('empty', 'error', { kind: 'heading', index: 1 }),
      check('title', 'error', { kind: 'field', field: 'title' }),
    ]);
    expect(targets.image.get(0)?.severity).toBe('warning');
    expect(targets.heading.get(1)?.severity).toBe('error');
    // The blocking finding leads, so choosing the mark opens it first.
    expect(targets.heading.get(1)?.checks.map((c) => c.id)).toEqual(['empty', 'skip']);
    expect(targets.link.size).toBe(0);
  });

  it('names a mark by its weight and findings for screen readers', () => {
    const proof = proofTargets([check('Image 1 has no alt text.', 'warning', { kind: 'image', index: 0 })]).image.get(0)!;
    expect(markLabel(proof)).toBe('Suggestion: Image 1 has no alt text. Show it in the margin.');
  });
});
