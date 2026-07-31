import { site } from './site';
import type { Post, WorkItem } from './types';

export function personSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    url: site.url,
    email: `mailto:${site.email}`,
    jobTitle: 'Software Engineer',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Bangalore',
      addressCountry: 'IN',
    },
    sameAs: [site.socials.linkedin, site.socials.github, site.socials.x],
    knowsAbout: [
      '.NET',
      'C#',
      'React',
      'Angular',
      'Azure',
      'SQL Server',
      'Applied AI',
      'Software Architecture',
    ],
  };
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.name,
    url: site.url,
  };
}

export function articleSchema(post: Post) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.isoDate,
    dateModified: post.isoDate,
    image: post.image.startsWith('http') ? post.image : `${site.url}${post.image}`,
    url: `${site.url}/writing/${post.slug}`,
    keywords: post.tags.join(', '),
    author: { '@type': 'Person', name: site.name, url: site.url },
    publisher: { '@type': 'Person', name: site.name, url: site.url },
    mainEntityOfPage: `${site.url}/writing/${post.slug}`,
  };
}

export function creativeWorkSchema(item: WorkItem) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: item.title,
    abstract: item.summary,
    url: `${site.url}/work/${item.slug}`,
    dateCreated: item.year,
    keywords: item.tech.join(', '),
    creator: { '@type': 'Person', name: site.name, url: site.url },
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: `${site.url}${it.url}`,
    })),
  };
}
