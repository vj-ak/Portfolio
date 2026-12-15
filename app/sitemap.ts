import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';
import { getProjects } from '@/lib/repositories/projects';
import { listPublishedSeries } from '@/lib/repositories/series';
import { getPublishedPosts } from '@/lib/data/writing';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const posts = await getPublishedPosts();
  const work = await getProjects();
  const series = await listPublishedSeries();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${site.url}/`, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${site.url}/writing/`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
  ];

  const workRoutes: MetadataRoute.Sitemap = work.map((w) => ({
    url: `${site.url}/work/${w.slug}/`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  // Articles the author asked search engines to leave out stay out of the sitemap too.
  const postRoutes: MetadataRoute.Sitemap = posts
    .filter((p) => !p.seo?.noIndex)
    .map((p) => ({
      url: `${site.url}/writing/${p.slug}/`,
      lastModified: new Date(p.isoDate),
      changeFrequency: 'weekly',
      priority: 0.6,
    }));

  // A series page lists only published parts, so it is public once one part is; it changes
  // whenever the series or one of those parts does.
  const latestPart = new Map<number, Date>();
  for (const p of posts) {
    if (!p.seriesId) continue;
    const changed = new Date(p.updatedIso ?? p.isoDate);
    const seen = latestPart.get(p.seriesId);
    if (!seen || changed > seen) latestPart.set(p.seriesId, changed);
  }
  const seriesRoutes: MetadataRoute.Sitemap = series.flatMap((s) => {
    const partChanged = latestPart.get(s.id);
    if (!partChanged) return [];
    return [
      {
        url: `${site.url}/writing/series/${s.slug}/`,
        lastModified: partChanged > s.updatedAt ? partChanged : s.updatedAt,
        changeFrequency: 'weekly' as const,
        priority: 0.5,
      },
    ];
  });

  return [...staticRoutes, ...workRoutes, ...postRoutes, ...seriesRoutes];
}
