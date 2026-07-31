import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';
import { work } from '@/lib/data/work';
import { posts } from '@/lib/data/writing';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${site.url}/`, lastModified: now, changeFrequency: 'monthly', priority: 1 },
    { url: `${site.url}/writing`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
  ];

  const workRoutes: MetadataRoute.Sitemap = work.map((w) => ({
    url: `${site.url}/work/${w.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  const postRoutes: MetadataRoute.Sitemap = posts.map((p) => ({
    url: `${site.url}/writing/${p.slug}`,
    lastModified: new Date(p.isoDate),
    changeFrequency: 'yearly',
    priority: 0.6,
  }));

  return [...staticRoutes, ...workRoutes, ...postRoutes];
}
