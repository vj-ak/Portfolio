// Client-safe snapshot of a post's editable fields (used by revisions & autosave).
export type PostSnapshot = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  image: string;
  tags: string[];
  status: 'draft' | 'published' | 'scheduled' | 'archived';
  pinned: boolean;
  categoryId: number | null;
  scheduledFor: string | null;
  seoTitle: string;
  seoDescription: string;
  ogImage: string;
};
