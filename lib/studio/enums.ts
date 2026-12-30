// Editorial vocabularies, dependency-free so browser code can import them without the database
// schema. lib/db/schema.ts builds its column enums from these lists.

// Editorial workflow (SRS 11.1). Only `published` is ever public.
export const postStatuses = [
  'draft',
  'in_review',
  'changes_requested',
  'ready',
  'scheduled',
  'published',
  'archived',
] as const;
export type PostStatus = (typeof postStatuses)[number];

export const contentTypes = [
  'technical-article',
  'tutorial',
  'case-study',
  'architecture',
  'engineering-notes',
  'thought-leadership',
  'research',
  'series-article',
] as const;
export type ContentType = (typeof contentTypes)[number];

export const difficulties = ['beginner', 'intermediate', 'advanced'] as const;
export type Difficulty = (typeof difficulties)[number];

export const credentialKinds = ['certification', 'course', 'award'] as const;
export type CredentialKind = (typeof credentialKinds)[number];

export const twitterCards = ['summary_large_image', 'summary'] as const;
export type TwitterCard = (typeof twitterCards)[number];

export type PostReference = { title: string; url: string; description: string };
