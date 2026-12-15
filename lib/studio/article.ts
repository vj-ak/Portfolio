import {
  contentTypes,
  difficulties,
  postStatuses,
  twitterCards,
  type ContentType,
  type PostReference,
} from './enums';
import type { ArticleDoc, PostSnapshot } from '@/lib/post-types';

export const DEFAULT_CONTENT_TYPE: ContentType = 'technical-article';

export const EMPTY_DOC: ArticleDoc = {
  title: '',
  subtitle: '',
  slug: '',
  excerpt: '',
  content: '',
  image: '',
  tags: [],
  categoryId: null,
  seriesId: null,
  seriesPosition: null,
  contentType: DEFAULT_CONTENT_TYPE,
  difficulty: null,
  language: 'en',
  pinned: false,
  references: [],
  seoTitle: '',
  seoDescription: '',
  focusKeyword: '',
  secondaryKeywords: [],
  canonicalUrl: '',
  noIndex: false,
  noFollow: false,
  ogTitle: '',
  ogDescription: '',
  ogImage: '',
  twitterCard: 'summary_large_image',
};

const str = (v: unknown): string => (typeof v === 'string' ? v : '');
const strList = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
const num = (v: unknown): number | null =>
  typeof v === 'number' && Number.isInteger(v) && v > 0 ? v : null;
const oneOf = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T =>
  typeof v === 'string' && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;

function references(v: unknown): PostReference[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((r): r is Record<string, unknown> => typeof r === 'object' && r !== null)
    .map((r) => ({ title: str(r.title), url: str(r.url), description: str(r.description) }));
}

/** Reads a stored snapshot of any age into the current shape, filling missing fields. */
export function normalizeSnapshot(raw: unknown): PostSnapshot {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  return {
    title: str(r.title),
    subtitle: str(r.subtitle),
    slug: str(r.slug),
    excerpt: str(r.excerpt),
    content: str(r.content),
    image: str(r.image),
    tags: strList(r.tags),
    categoryId: num(r.categoryId),
    seriesId: num(r.seriesId),
    seriesPosition: num(r.seriesPosition),
    contentType: oneOf(r.contentType, contentTypes, DEFAULT_CONTENT_TYPE),
    difficulty: typeof r.difficulty === 'string' && (difficulties as readonly string[]).includes(r.difficulty)
      ? (r.difficulty as ArticleDoc['difficulty'])
      : null,
    language: str(r.language) || 'en',
    pinned: r.pinned === true,
    references: references(r.references),
    seoTitle: str(r.seoTitle),
    seoDescription: str(r.seoDescription),
    focusKeyword: str(r.focusKeyword),
    secondaryKeywords: strList(r.secondaryKeywords),
    canonicalUrl: str(r.canonicalUrl),
    noIndex: r.noIndex === true,
    noFollow: r.noFollow === true,
    ogTitle: str(r.ogTitle),
    ogDescription: str(r.ogDescription),
    ogImage: str(r.ogImage),
    twitterCard: oneOf(r.twitterCard, twitterCards, 'summary_large_image'),
    status: oneOf(r.status, postStatuses, 'draft'),
    scheduledFor: typeof r.scheduledFor === 'string' && r.scheduledFor ? r.scheduledFor : null,
  };
}

/** The editable document inside a snapshot. */
export function docFromSnapshot(s: PostSnapshot): ArticleDoc {
  const { status: _status, scheduledFor: _scheduledFor, ...doc } = s;
  return doc;
}

function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, canonical((value as Record<string, unknown>)[key])]),
    );
  }
  return value;
}

/** Whether two documents hold the same content, whatever order their fields were built in. */
export function sameDoc(a: ArticleDoc, b: ArticleDoc): boolean {
  return JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
}
