import { z } from 'zod';
import { contentTypes, difficulties, twitterCards } from '@/lib/studio/enums';

/** An empty value, a site-relative path, or a full http(s) URL; never another scheme. */
export function isSafeUrl(value: string): boolean {
  if (!value) return true;
  if (value.startsWith('/') && !value.startsWith('//')) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

const safeUrl = (max: number, message: string) => z.string().trim().max(max).refine(isSafeUrl, message);

/** Server-side contract for a saved article document (SRS 17). Limits are generous on purpose. */
export const articleDocSchema = z.object({
  title: z.string().max(250, 'Keep the title under 250 characters.'),
  subtitle: z.string().max(300, 'Keep the subtitle under 300 characters.'),
  slug: z.string().trim().max(200),
  excerpt: z.string().max(600, 'Keep the excerpt under 600 characters.'),
  content: z.string().max(500_000, 'The article is too long to save.'),
  image: safeUrl(500, 'Use an uploaded image or a full https:// address.'),
  tags: z.array(z.string().trim().min(1).max(40)).max(20, 'Use at most 20 tags.'),
  categoryId: z.number().int().positive().nullable(),
  seriesId: z.number().int().positive().nullable(),
  seriesPosition: z.number().int().min(1).max(999).nullable(),
  contentType: z.enum(contentTypes),
  difficulty: z.enum(difficulties).nullable(),
  language: z.string().regex(/^[a-z]{2,3}(?:-[A-Z]{2})?$/, 'Use a language code such as en.'),
  pinned: z.boolean(),
  references: z
    .array(
      z.object({
        title: z.string().trim().max(200),
        url: safeUrl(500, 'Each reference needs a full https:// address.'),
        description: z.string().trim().max(300),
      }),
    )
    .max(50, 'Use at most 50 references.'),
  seoTitle: z.string().max(200),
  seoDescription: z.string().max(400),
  focusKeyword: z.string().max(100),
  secondaryKeywords: z.array(z.string().trim().min(1).max(60)).max(10),
  canonicalUrl: z.string().trim().max(500),
  noIndex: z.boolean(),
  noFollow: z.boolean(),
  ogTitle: z.string().max(200),
  ogDescription: z.string().max(400),
  ogImage: safeUrl(500, 'Use an uploaded image or a full https:// address.'),
  twitterCard: z.enum(twitterCards),
});

export function fieldErrorsFrom(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form');
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
