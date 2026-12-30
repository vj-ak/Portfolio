// What a link knows of the page it leads to, carried in data attributes so that page's skeleton can
// set its header in its real lines while it loads (components/loading). Plain data on both sides:
// server components write it with `pageHeaderData`, the navigation line reads it back.

import { CONTENT_TYPE_LABELS, DIFFICULTY_LABELS } from '@/lib/studio/content-types';
import type { ContentType } from '@/lib/studio/enums';
import type { Post, WorkItem } from '@/lib/types';
import { readingTime, statementText } from '@/lib/utils';

/** A page's header as a link knows it. `title` alone is enough; the rest sharpens the skeleton. */
export type PageHeader = {
  title: string;
  /** The paragraph under the title: an article's subtitle, a case study's summary. */
  lead?: string;
  /** The meta row's items, as shown. */
  meta?: string[];
  /** An article's topics; empty when it has none. */
  tags?: string[];
  /** A case study's link pills; empty when it has none. */
  actions?: string[];
};

/** The hero and its skeleton share one heading, even when a Studio field is cleared. */
export function homeHeader(name: string, headline: string[]): PageHeader {
  const lines = headline.map((line) => line.trim()).filter(Boolean);
  const title = name.trim();
  if (!title) return { title: statementText(lines) || 'Engineering portfolio' };
  if (!lines.length || lines.join(' ') === title) return { title };
  return { title, lead: statementText(lines) };
}

/** One item of an article's meta row. `label` is read before it by assistive technology, not shown. */
export type MetaItem = { text: string; label?: string };

/** The meta row under an article's title: date, reading time, the latest update, content type and difficulty. */
export function articleMeta(post: Post): MetaItem[] {
  const minutes = post.readingTime || readingTime(post.content);
  const contentType =
    post.contentType && Object.hasOwn(CONTENT_TYPE_LABELS, post.contentType)
      ? CONTENT_TYPE_LABELS[post.contentType as ContentType]
      : undefined;
  const difficulty = post.difficulty ? DIFFICULTY_LABELS[post.difficulty] : undefined;
  const items: MetaItem[] = [{ text: post.date }, { text: `${minutes} min read` }];
  if (post.updatedDate && post.updatedDate !== post.date) items.push({ text: `Updated ${post.updatedDate}` });
  if (contentType) items.push({ text: contentType });
  if (difficulty) items.push({ text: difficulty, label: 'Difficulty: ' });
  return items;
}

export function articleHeader(post: Post): PageHeader {
  return {
    title: post.title,
    lead: post.subtitle?.trim() || undefined,
    meta: articleMeta(post).map((item) => item.text),
    tags: post.tags,
  };
}

/** The case-study links, in the order the page sets them. */
export function projectActions(item: WorkItem): string[] {
  return [item.links?.github ? 'Source code' : '', item.links?.live ? 'Live site' : ''].filter(Boolean);
}

export function projectHeader(item: WorkItem): PageHeader {
  return {
    title: item.title,
    lead: item.summary,
    meta: [item.year, item.category, item.role],
    actions: projectActions(item),
  };
}

/** The data attributes that carry `header` on a link to its page. */
export function pageHeaderData({ title, lead, meta, tags, actions }: PageHeader) {
  return {
    'data-page-title': title,
    ...(lead !== undefined ? { 'data-page-lead': lead } : {}),
    ...(meta ? { 'data-page-meta': JSON.stringify(meta) } : {}),
    ...(tags ? { 'data-page-tags': JSON.stringify(tags) } : {}),
    ...(actions ? { 'data-page-actions': JSON.stringify(actions) } : {}),
  };
}

function list(json: string | undefined): string[] | undefined {
  if (json === undefined) return undefined;
  try {
    const value: unknown = JSON.parse(json);
    return Array.isArray(value) && value.every((item) => typeof item === 'string') ? value : undefined;
  } catch {
    return undefined;
  }
}

/** The header a link carries (`pageHeaderData`, or a bare `data-page-title`), or null. */
export function readPageHeader(link: HTMLElement): PageHeader | null {
  const { pageTitle, pageLead, pageMeta, pageTags, pageActions } = link.dataset;
  if (pageTitle === undefined) return null;
  return { title: pageTitle, lead: pageLead, meta: list(pageMeta), tags: list(pageTags), actions: list(pageActions) };
}
