import { sql } from 'drizzle-orm';
import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
  type AnySQLiteColumn,
} from 'drizzle-orm/sqlite-core';
import type { PostSnapshot } from '@/lib/post-types';
import type { ArchitectureDiagram, Metric } from '@/lib/types';
import { contentTypes, difficulties, postStatuses, twitterCards, type PostReference } from '@/lib/studio/enums';

export {
  contentTypes,
  difficulties,
  postStatuses,
  twitterCards,
  type ContentType,
  type Difficulty,
  type PostReference,
  type PostStatus,
  type TwitterCard,
} from '@/lib/studio/enums';

export const categories = sqliteTable('categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  parentId: integer('parent_id').references((): AnySQLiteColumn => categories.id, {
    onDelete: 'set null',
  }),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }),
});

export const series = sqliteTable('series', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  coverImage: text('cover_image').notNull().default(''),
  isPublished: integer('is_published', { mode: 'boolean' }).notNull().default(true),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const posts = sqliteTable(
  'posts',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    subtitle: text('subtitle').notNull().default(''),
    excerpt: text('excerpt').notNull().default(''),
    content: text('content').notNull().default(''),
    image: text('image').notNull().default(''),
    tags: text('tags', { mode: 'json' })
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'`),
    status: text('status', { enum: postStatuses }).notNull().default('draft'),
    contentType: text('content_type', { enum: contentTypes }).notNull().default('technical-article'),
    difficulty: text('difficulty', { enum: difficulties }),
    language: text('language').notNull().default('en'),
    pinned: integer('pinned', { mode: 'boolean' }).notNull().default(false),
    categoryId: integer('category_id').references(() => categories.id, {
      onDelete: 'set null',
    }),
    seriesId: integer('series_id').references(() => series.id, { onDelete: 'set null' }),
    seriesPosition: integer('series_position'),
    references: text('article_references', { mode: 'json' })
      .$type<PostReference[]>()
      .notNull()
      .default(sql`'[]'`),
    wordCount: integer('word_count').notNull().default(0),
    readingTime: integer('reading_time').notNull().default(1),
    // Optimistic concurrency token: every write increments it (SRS 7.6).
    version: integer('version').notNull().default(1),
    reviewNote: text('review_note').notNull().default(''),
    publishedAt: integer('published_at', { mode: 'timestamp_ms' }),
    scheduledFor: integer('scheduled_for', { mode: 'timestamp_ms' }),
    seoTitle: text('seo_title'),
    seoDescription: text('seo_description'),
    ogImage: text('og_image'),
    ogTitle: text('og_title'),
    ogDescription: text('og_description'),
    focusKeyword: text('focus_keyword'),
    secondaryKeywords: text('secondary_keywords', { mode: 'json' })
      .$type<string[]>()
      .notNull()
      .default(sql`'[]'`),
    canonicalUrl: text('canonical_url'),
    noIndex: integer('no_index', { mode: 'boolean' }).notNull().default(false),
    noFollow: integer('no_follow', { mode: 'boolean' }).notNull().default(false),
    twitterCard: text('twitter_card', { enum: twitterCards }).notNull().default('summary_large_image'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .$defaultFn(() => new Date()),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [
    index('posts_status_idx').on(t.status),
    index('posts_published_at_idx').on(t.publishedAt),
    index('posts_updated_at_idx').on(t.updatedAt),
    index('posts_category_idx').on(t.categoryId),
    uniqueIndex('posts_series_position_unique')
      .on(t.seriesId, t.seriesPosition)
      .where(sql`series_id IS NOT NULL`),
  ],
);

export const postRedirects = sqliteTable('post_redirects', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  oldSlug: text('old_slug').notNull().unique(),
  postId: integer('post_id')
    .notNull()
    .references(() => posts.id, { onDelete: 'cascade' }),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const activityLog = sqliteTable(
  'activity_log',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    actor: text('actor').notNull().default(''),
    action: text('action').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: integer('entity_id'),
    entityLabel: text('entity_label').notNull().default(''),
    detail: text('detail').notNull().default(''),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [index('activity_created_idx').on(t.createdAt)],
);

export const media = sqliteTable('media', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  filename: text('filename').notNull().unique(),
  originalName: text('original_name').notNull(),
  mime: text('mime').notNull(),
  width: integer('width'),
  height: integer('height'),
  sizeBytes: integer('size_bytes').notNull(),
  hasAvif: integer('has_avif', { mode: 'boolean' }).notNull().default(false),
  alt: text('alt').notNull().default(''),
  caption: text('caption').notNull().default(''),
  credit: text('credit').notNull().default(''),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  value: text('value', { mode: 'json' }).$type<Record<string, unknown>>().notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const postRevisions = sqliteTable(
  'post_revisions',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    postId: integer('post_id')
      .notNull()
      .references(() => posts.id, { onDelete: 'cascade' }),
    snapshot: text('snapshot', { mode: 'json' }).$type<PostSnapshot>().notNull(),
    label: text('label').notNull().default('edit'),
    // The article version this snapshot captured; null on revisions older than versioning.
    version: integer('version'),
    summary: text('summary').notNull().default(''),
    actor: text('actor').notNull().default(''),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [
    uniqueIndex('post_revisions_version_unique')
      .on(t.postId, t.version)
      .where(sql`version IS NOT NULL`),
  ],
);

export const postAutosaves = sqliteTable('post_autosaves', {
  postId: integer('post_id')
    .primaryKey()
    .references(() => posts.id, { onDelete: 'cascade' }),
  snapshot: text('snapshot', { mode: 'json' }).$type<PostSnapshot>().notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const experience = sqliteTable('experience', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  company: text('company').notNull(),
  /** The client the role was for, when the company places people with clients. */
  client: text('client').notNull().default(''),
  clientPeriod: text('client_period').notNull().default(''),
  /** Work done for the client; `outcomes` then holds the company's own. */
  clientOutcomes: text('client_outcomes', { mode: 'json' }).$type<string[]>().notNull().default(sql`'[]'`),
  role: text('role').notNull(),
  period: text('period').notNull().default(''),
  location: text('location').notNull().default(''),
  type: text('type').notNull().default(''),
  current: integer('current', { mode: 'boolean' }).notNull().default(false),
  outcomes: text('outcomes', { mode: 'json' }).$type<string[]>().notNull().default(sql`'[]'`),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(() => new Date()),
});

export const capabilityGroups = sqliteTable('capability_groups', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  blurb: text('blurb').notNull().default(''),
  items: text('items', { mode: 'json' }).$type<string[]>().notNull().default(sql`'[]'`),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(() => new Date()),
});

export const credentialKinds = ['certification', 'award'] as const;
export type CredentialKind = (typeof credentialKinds)[number];

export const credentials = sqliteTable('credentials', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  kind: text('kind', { enum: credentialKinds }).notNull().default('certification'),
  title: text('title').notNull(),
  issuer: text('issuer'),
  badge: text('badge'),
  org: text('org'),
  year: text('year'),
  detail: text('detail'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(() => new Date()),
});

export const projects = sqliteTable('projects', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  year: text('year').notNull().default(''),
  role: text('role').notNull().default(''),
  category: text('category').notNull().default(''),
  summary: text('summary').notNull().default(''),
  tech: text('tech', { mode: 'json' }).$type<string[]>().notNull().default(sql`'[]'`),
  featured: integer('featured', { mode: 'boolean' }).notNull().default(false),
  image: text('image').notNull().default(''),
  imageAlt: text('image_alt').notNull().default(''),
  links: text('links', { mode: 'json' })
    .$type<{ github?: string; live?: string }>()
    .notNull()
    .default(sql`'{}'`),
  problem: text('problem'),
  challenge: text('challenge'),
  approach: text('approach', { mode: 'json' }).$type<string[]>().notNull().default(sql`'[]'`),
  architectureSummary: text('architecture_summary'),
  architectureDiagram: text('architecture_diagram', { mode: 'json' }).$type<ArchitectureDiagram | null>(),
  impact: text('impact', { mode: 'json' }).$type<Metric[]>().notNull().default(sql`'[]'`),
  timeline: text('timeline', { mode: 'json' })
    .$type<{ phase: string; detail: string }[]>()
    .notNull()
    .default(sql`'[]'`),
  lessons: text('lessons', { mode: 'json' }).$type<string[]>().notNull().default(sql`'[]'`),
  screens: text('screens', { mode: 'json' })
    .$type<{ src: string; alt: string; caption: string }[]>()
    .notNull()
    .default(sql`'[]'`),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(() => new Date()),
});

export const skills = sqliteTable('skills', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  category: text('category').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull().$defaultFn(() => new Date()),
});

export type PostRow = typeof posts.$inferSelect;
export type NewPostRow = typeof posts.$inferInsert;
export type CategoryRow = typeof categories.$inferSelect;
export type SeriesRow = typeof series.$inferSelect;
export type PostRedirectRow = typeof postRedirects.$inferSelect;
export type ActivityRow = typeof activityLog.$inferSelect;
export type MediaRow = typeof media.$inferSelect;
export type SettingsRow = typeof settings.$inferSelect;
export type PostRevisionRow = typeof postRevisions.$inferSelect;
export type PostAutosaveRow = typeof postAutosaves.$inferSelect;
export type ExperienceRow = typeof experience.$inferSelect;
export type CapabilityGroupRow = typeof capabilityGroups.$inferSelect;
export type CredentialRow = typeof credentials.$inferSelect;
export type ProjectRow = typeof projects.$inferSelect;
export type SkillRow = typeof skills.$inferSelect;
