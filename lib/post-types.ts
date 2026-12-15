import type { ContentType, Difficulty, PostReference, PostStatus, TwitterCard } from '@/lib/studio/enums';

/** Everything an author edits about an article, held as one coherent document (SRS 7.1). */
export type ArticleDoc = {
  title: string;
  subtitle: string;
  slug: string;
  excerpt: string;
  /** Sanitized HTML from the rich-text editor. */
  content: string;
  /** Cover image URL. */
  image: string;
  tags: string[];
  categoryId: number | null;
  seriesId: number | null;
  seriesPosition: number | null;
  contentType: ContentType;
  difficulty: Difficulty | null;
  language: string;
  pinned: boolean;
  references: PostReference[];
  seoTitle: string;
  seoDescription: string;
  focusKeyword: string;
  secondaryKeywords: string[];
  canonicalUrl: string;
  noIndex: boolean;
  noFollow: boolean;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  twitterCard: TwitterCard;
};

// Client-safe snapshot of a post (revisions and autosaves). Snapshots written before the Studio
// redesign lack most fields; read them through normalizeSnapshot in lib/studio/article.ts.
export type PostSnapshot = ArticleDoc & {
  status: PostStatus;
  scheduledFor: string | null;
};
