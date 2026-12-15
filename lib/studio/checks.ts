import type { ArticleDoc } from '@/lib/post-types';
import { contentTypes, type PostStatus } from './enums';
import { firstParagraphText, htmlToText, readHeadings, readImages, readLinks } from './html';
import { countWords } from './metrics';
import { slugProblem, toSlug } from './slug';

export type CheckSeverity = 'error' | 'warning';

export type CheckField =
  | 'title'
  | 'slug'
  | 'excerpt'
  | 'image'
  | 'contentType'
  | 'categoryId'
  | 'content'
  | 'seoTitle'
  | 'seoDescription'
  | 'focusKeyword'
  | 'canonicalUrl'
  | 'noIndex'
  | 'ogImage';

/** Where a check points: a form field, or the nth heading, image or link in the content. */
export type CheckTarget =
  | { kind: 'field'; field: CheckField }
  | { kind: 'heading' | 'image' | 'link'; index: number };

export type Check = {
  id: string;
  severity: CheckSeverity;
  group: 'publishing' | 'seo';
  message: string;
  target: CheckTarget;
};

export type CheckPolicy = { requireCover: boolean; requireExcerpt: boolean };

export type CheckContext = {
  policy?: CheckPolicy;
  /** Set by the server, which knows whether another article owns the slug. */
  slugTaken?: boolean;
  /** Slugs of published articles; internal-link checks are skipped when absent. */
  publishedSlugs?: ReadonlySet<string>;
  /** Existing category ids; the category check is skipped when absent. */
  categoryIds?: ReadonlySet<number>;
  status?: PostStatus;
};

export const TITLE_MAX = 250;
export const SEO_TITLE_MAX = 60;
export const META_DESCRIPTION_MIN = 70;
export const META_DESCRIPTION_MAX = 160;
export const THIN_CONTENT_WORDS = 80;

const DEFAULT_POLICY: CheckPolicy = { requireCover: false, requireExcerpt: false };

// Internal article links: relative, or absolute on the site's own host.
const INTERNAL_ARTICLE = /^(?:https?:\/\/(?:www\.)?vijayakash\.com)?\/writing\/([a-z0-9-]+)\/?(?:[?#].*)?$/i;

function field(name: CheckField): CheckTarget {
  return { kind: 'field', field: name };
}

function listJoin(items: string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

/**
 * Publishing and SEO checks for one article (SRS 10.3 and 17.1). Errors block approval,
 * publishing and scheduling; warnings are advice and never block.
 */
export function runChecks(doc: ArticleDoc, ctx: CheckContext = {}): Check[] {
  const policy = ctx.policy ?? DEFAULT_POLICY;
  const checks: Check[] = [];
  const add = (
    id: string,
    severity: CheckSeverity,
    group: Check['group'],
    message: string,
    target: CheckTarget,
  ) => checks.push({ id, severity, group, message, target });

  const title = doc.title.trim();
  if (!title) add('title-missing', 'error', 'publishing', 'Add a title.', field('title'));
  else if (title.length > TITLE_MAX) {
    add('title-long', 'error', 'publishing', `Shorten the title to ${TITLE_MAX} characters (now ${title.length}).`, field('title'));
  }

  const slugIssue = slugProblem(doc.slug);
  if (slugIssue) add('slug-invalid', 'error', 'publishing', slugIssue, field('slug'));
  else if (ctx.slugTaken) {
    add('slug-taken', 'error', 'publishing', 'Another article already uses this slug.', field('slug'));
  }

  if (!(contentTypes as readonly string[]).includes(doc.contentType)) {
    add('content-type', 'error', 'publishing', 'Choose a content type.', field('contentType'));
  }

  if (doc.categoryId !== null && ctx.categoryIds && !ctx.categoryIds.has(doc.categoryId)) {
    add('category-missing', 'error', 'publishing', 'The chosen category no longer exists.', field('categoryId'));
  }

  const words = countWords(htmlToText(doc.content));
  const images = readImages(doc.content);
  if (words === 0 && images.length === 0) {
    add('content-empty', 'error', 'publishing', 'The article has no content yet.', field('content'));
  } else if (words < THIN_CONTENT_WORDS) {
    add(
      'content-thin',
      'warning',
      'publishing',
      `Only ${words} ${words === 1 ? 'word' : 'words'} so far; aim for enough to stand on its own.`,
      field('content'),
    );
  }

  // The public page promotes the top heading level to H2, so hierarchy is judged relative to it.
  const headings = readHeadings(doc.content);
  const top = headings.length ? Math.min(...headings.map((h) => h.level)) : 2;
  let previous: number | null = null;
  headings.forEach((h, index) => {
    const level = h.level - top + 2;
    if (!h.text) {
      add(`heading-empty-${index}`, 'error', 'publishing', `Heading ${index + 1} is empty.`, { kind: 'heading', index });
    } else if (previous !== null && level > previous + 1) {
      add(
        `heading-skip-${index}`,
        'warning',
        'seo',
        `“${h.text}” skips from H${previous} to H${level}.`,
        { kind: 'heading', index },
      );
    }
    previous = level;
  });

  images.forEach((img, index) => {
    if (!img.alt) {
      add(`image-alt-${index}`, 'warning', 'seo', `Image ${index + 1} has no alt text.`, { kind: 'image', index });
    }
  });

  if (!doc.image) {
    add(
      'cover-missing',
      policy.requireCover ? 'error' : 'warning',
      'publishing',
      'Add a cover image.',
      field('image'),
    );
  }

  if (policy.requireExcerpt && !doc.excerpt.trim()) {
    add('excerpt-missing', 'error', 'publishing', 'Add an excerpt.', field('excerpt'));
  }

  readLinks(doc.content).forEach((link, index) => {
    if (!link.href.trim()) {
      add(`link-empty-${index}`, 'warning', 'publishing', `Link “${link.text || index + 1}” has no address.`, { kind: 'link', index });
      return;
    }
    const internal = link.href.match(INTERNAL_ARTICLE);
    if (internal && ctx.publishedSlugs && internal[1] !== doc.slug && !ctx.publishedSlugs.has(internal[1])) {
      add(
        `link-broken-${index}`,
        'warning',
        'publishing',
        `Link “${link.text || link.href}” points to an article that is not published.`,
        { kind: 'link', index },
      );
    }
  });

  const seoTitle = doc.seoTitle.trim() || title;
  if (!doc.seoTitle.trim()) {
    add('seo-title-missing', 'warning', 'seo', 'No SEO title; search results will use the article title.', field('seoTitle'));
  }
  if (seoTitle.length > SEO_TITLE_MAX) {
    add(
      'seo-title-long',
      'warning',
      'seo',
      `The search title is ${seoTitle.length} characters; results show about ${SEO_TITLE_MAX}.`,
      field('seoTitle'),
    );
  }

  const description = doc.seoDescription.trim() || doc.excerpt.trim();
  if (!description) {
    add('meta-missing', 'warning', 'seo', 'Add a meta description or an excerpt for search results.', field('seoDescription'));
  } else if (description.length < META_DESCRIPTION_MIN || description.length > META_DESCRIPTION_MAX) {
    add(
      'meta-length',
      'warning',
      'seo',
      `The description is ${description.length} characters; aim for ${META_DESCRIPTION_MIN}–${META_DESCRIPTION_MAX}.`,
      field('seoDescription'),
    );
  }

  const keyword = doc.focusKeyword.trim().toLowerCase();
  if (keyword) {
    const missing: string[] = [];
    if (!seoTitle.toLowerCase().includes(keyword)) missing.push('title');
    if (!description.toLowerCase().includes(keyword)) missing.push('description');
    if (!doc.slug.includes(toSlug(keyword))) missing.push('slug');
    if (!firstParagraphText(doc.content).toLowerCase().includes(keyword)) missing.push('opening paragraph');
    if (missing.length) {
      add(
        'keyword-placement',
        'warning',
        'seo',
        `The focus keyword “${doc.focusKeyword.trim()}” is missing from the ${listJoin(missing)}.`,
        field('focusKeyword'),
      );
    }
  }

  const canonical = doc.canonicalUrl.trim();
  if (canonical) {
    let valid = false;
    try {
      const url = new URL(canonical);
      valid = url.protocol === 'https:' || url.protocol === 'http:';
    } catch {
      valid = false;
    }
    if (!valid) {
      add('canonical-invalid', 'error', 'seo', 'The canonical URL must be a full http(s) address.', field('canonicalUrl'));
    }
  }

  if (doc.noIndex) {
    add('noindex', 'warning', 'seo', 'Search engines are told not to index this article.', field('noIndex'));
  }

  if (!doc.ogImage && !doc.image) {
    add('social-image', 'warning', 'seo', 'No social preview image; shared links will show none.', field('ogImage'));
  }

  return checks;
}

export function blockingChecks(checks: readonly Check[]): Check[] {
  return checks.filter((c) => c.severity === 'error');
}
