import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import type { PostSnapshot } from '@/lib/post-types';
import type { ArchitectureDiagram, Metric } from '@/lib/types';

export const postStatuses = ['draft', 'published', 'scheduled', 'archived'] as const;
export type PostStatus = (typeof postStatuses)[number];

export const categories = sqliteTable('categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const posts = sqliteTable('posts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  excerpt: text('excerpt').notNull().default(''),
  content: text('content').notNull().default(''),
  image: text('image').notNull().default(''),
  tags: text('tags', { mode: 'json' })
    .$type<string[]>()
    .notNull()
    .default(sql`'[]'`),
  status: text('status', { enum: postStatuses }).notNull().default('draft'),
  pinned: integer('pinned', { mode: 'boolean' }).notNull().default(false),
  categoryId: integer('category_id').references(() => categories.id, {
    onDelete: 'set null',
  }),
  publishedAt: integer('published_at', { mode: 'timestamp_ms' }),
  scheduledFor: integer('scheduled_for', { mode: 'timestamp_ms' }),
  seoTitle: text('seo_title'),
  seoDescription: text('seo_description'),
  ogImage: text('og_image'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .notNull()
    .$defaultFn(() => new Date()),
});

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

export const postRevisions = sqliteTable('post_revisions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  postId: integer('post_id')
    .notNull()
    .references(() => posts.id, { onDelete: 'cascade' }),
  snapshot: text('snapshot', { mode: 'json' }).$type<PostSnapshot>().notNull(),
  label: text('label').notNull().default('edit'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .$defaultFn(() => new Date()),
});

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
export type MediaRow = typeof media.$inferSelect;
export type SettingsRow = typeof settings.$inferSelect;
export type PostRevisionRow = typeof postRevisions.$inferSelect;
export type PostAutosaveRow = typeof postAutosaves.$inferSelect;
export type ExperienceRow = typeof experience.$inferSelect;
export type CapabilityGroupRow = typeof capabilityGroups.$inferSelect;
export type CredentialRow = typeof credentials.$inferSelect;
export type ProjectRow = typeof projects.$inferSelect;
export type SkillRow = typeof skills.$inferSelect;
