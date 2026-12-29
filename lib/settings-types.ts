import type { ContentType } from '@/lib/studio/enums';

/** Blog Studio defaults and publishing policy (SRS 21), stored under the `blog` settings key. */
export type BlogSettings = {
  /** Words per minute used for estimated reading time. */
  readingSpeed: number;
  defaultContentType: ContentType;
  defaultCategoryId: number | null;
  /** Publishing policy: a missing cover or excerpt blocks publication when true. */
  requireCover: boolean;
  requireExcerpt: boolean;
  /** Pause before the editor autosaves, in milliseconds. */
  autosaveDelayMs: number;
  /** Revisions kept per article; older ones are pruned. */
  revisionLimit: number;
  /** Articles per page in the Studio's article list. */
  pageSize: number;
};

export type SiteSettings = {
  name: string;
  shortName: string;
  monogram: string;
  role: string;
  title: string;
  description: string;
  url: string;
  locale: string;
  email: string;
  location: string;
  resume: string;
  ogImage: string;
  socials: { github: string; linkedin: string; x: string };
  hero: { headline: string[]; intro: string; availability: string };
  about: { lead: string; body: string[]; quote: string };
  footer: { tagline: string };
  /** `note` stands beside a fixed figure or the `{ai}` count in "At a glance"; the rest write their own (lib/glance.ts). */
  metrics: { value: string; label: string; note?: string }[];
  heroMeta: { label: string; value: string }[];
  aboutFacts: { label: string; value: string }[];
  announcement: {
    enabled: boolean;
    message: string;
    linkLabel: string;
    linkHref: string;
    dismissible: boolean;
    variant: 'accent' | 'info' | 'success' | 'warning';
    startsAt: string;
    endsAt: string;
  };
};
