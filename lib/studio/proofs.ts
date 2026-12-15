import 'server-only';
import { getBlogSettings } from '@/lib/blog-settings';
import type { PostRow } from '@/lib/db/schema';
import { listCategories } from '@/lib/repositories/categories';
import { docFromRow, listPublishedSlugs } from '@/lib/repositories/posts';
import { runChecks, type Check, type CheckContext } from './checks';

/** Everything the checks need to know about the rest of the site, loaded once per request. */
export async function loadCheckContext(): Promise<CheckContext> {
  const [settings, categories, publishedSlugs] = await Promise.all([
    getBlogSettings(),
    listCategories(),
    listPublishedSlugs(),
  ]);
  return {
    policy: { requireCover: settings.requireCover, requireExcerpt: settings.requireExcerpt },
    categoryIds: new Set(categories.map((c) => c.id)),
    publishedSlugs,
  };
}

export type ProofSummary = { errors: number; warnings: number; checks: Check[] };

export function proofSummary(row: PostRow, ctx: CheckContext): ProofSummary {
  const checks = runChecks(docFromRow(row), { ...ctx, status: row.status });
  return {
    errors: checks.filter((c) => c.severity === 'error').length,
    warnings: checks.filter((c) => c.severity === 'warning').length,
    checks,
  };
}
