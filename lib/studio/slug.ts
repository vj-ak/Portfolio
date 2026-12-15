export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SLUG_MAX_LENGTH = 120;

// Words the public routes or feeds own, so no article may take them.
export const RESERVED_SLUGS: ReadonlySet<string> = new Set([
  'admin',
  'api',
  'category',
  'categories',
  'feed',
  'new',
  'page',
  'preview',
  'rss',
  'search',
  'series',
  'sitemap',
  'tag',
  'tags',
]);

/** Lowercase, hyphen-separated, ASCII-only slug derived from any title. */
export function toSlug(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, SLUG_MAX_LENGTH)
    .replace(/-+$/g, '');
}

/** A reason the slug is unusable, or null when it is valid (uniqueness is checked separately). */
export function slugProblem(slug: string): string | null {
  if (!slug) return 'Add a slug.';
  if (slug.length > SLUG_MAX_LENGTH) return `Keep the slug under ${SLUG_MAX_LENGTH} characters.`;
  if (!SLUG_PATTERN.test(slug)) return 'Use lowercase letters, numbers and single hyphens, with no hyphen at either end.';
  if (RESERVED_SLUGS.has(slug)) return `“${slug}” is reserved by the site. Choose another slug.`;
  return null;
}
