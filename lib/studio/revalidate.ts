import 'server-only';
import { revalidatePath } from 'next/cache';

/** Drops cached copies of the public pages an article appears on. */
export function revalidatePublicArticle(...slugs: (string | null | undefined)[]): void {
  revalidatePath('/');
  revalidatePath('/writing');
  for (const slug of slugs) if (slug) revalidatePath(`/writing/${slug}`);
  revalidatePath('/feed.xml');
  revalidatePath('/sitemap.xml');
}
