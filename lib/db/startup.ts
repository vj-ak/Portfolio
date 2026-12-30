import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import type BetterSqlite3 from 'better-sqlite3';
import { and, eq, ne, sql } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { db } from './index';
import { posts, experience, capabilityGroups, credentials, projects, skills } from './schema';
import { readBlogSettingsNow } from '@/lib/blog-settings';
import { computeMetrics } from '@/lib/studio/metrics';
import { experience as experienceData } from '@/lib/data/experience';
import { capabilities as capabilitiesData } from '@/lib/data/capabilities';
import { certifications, courses, awards } from '@/lib/data/credentials';
import { work as workData } from '@/lib/data/work';
import { skills as skillsData } from '@/lib/data/skills';

type SeedPost = {
  slug: string;
  title: string;
  excerpt?: string;
  content?: string;
  image?: string;
  tags?: string[];
  isoDate?: string;
};

let hasRun = false;

// Applies pending migrations and seeds each table from static defaults on first boot.
export function runStartupMigrations(): void {
  if (hasRun) return;
  hasRun = true;

  backupBeforeMigrations();
  migrate(db, { migrationsFolder: path.join(process.cwd(), 'drizzle') });

  seedPosts();
  seedExperience();
  seedCapabilities();
  seedCredentials();
  seedProjects();
  seedSkills();
  backfillPostMetrics();
}

const BACKUPS_KEPT = 5;

/**
 * Copies the database aside before an existing install applies new migrations (SRS 24.2), then
 * checks that the copy opens and is intact. A fresh database has nothing to protect.
 */
function backupBeforeMigrations(): void {
  const journalPath = path.join(process.cwd(), 'drizzle', 'meta', '_journal.json');
  if (!fs.existsSync(journalPath)) return;
  const journal = JSON.parse(fs.readFileSync(journalPath, 'utf8')) as { entries: { tag: string }[] };

  let applied = 0;
  try {
    applied = db.get<{ n: number }>(sql`select count(*) as n from __drizzle_migrations`)?.n ?? 0;
  } catch {
    return;
  }
  if (applied === 0 || applied >= journal.entries.length) return;

  const dbPath = process.env.DB_PATH || path.join(process.cwd(), 'data', 'cms.db');
  const dir = path.join(path.dirname(dbPath), 'backups');
  const latest = journal.entries[journal.entries.length - 1]?.tag ?? 'pending';
  const target = path.join(dir, `cms-${new Date().toISOString().replace(/[:.]/g, '-')}-before-${latest}.db`);
  try {
    fs.mkdirSync(dir, { recursive: true });
    db.run(sql`VACUUM INTO ${target}`);
    const Database = createRequire(import.meta.url)('better-sqlite3') as typeof BetterSqlite3;
    const copy = new Database(target, { readonly: true, fileMustExist: true });
    const integrity = copy.pragma('integrity_check', { simple: true });
    copy.close();
    if (integrity !== 'ok') throw new Error(`backup integrity check returned ${String(integrity)}`);
    console.log(`[db] verified backup ${target} before applying migrations`);
  } catch (error) {
    console.error('[db] could not back up the database before migrating', error);
    return;
  }

  const backups = fs
    .readdirSync(dir)
    .filter((f) => f.startsWith('cms-') && f.endsWith('.db'))
    .sort();
  for (const old of backups.slice(0, Math.max(0, backups.length - BACKUPS_KEPT))) {
    fs.rmSync(path.join(dir, old), { force: true });
  }
}

/** Fills word counts and reading times for articles written before they were stored. */
function backfillPostMetrics(): void {
  const rows = db
    .select({ id: posts.id, content: posts.content })
    .from(posts)
    .where(and(eq(posts.wordCount, 0), ne(posts.content, '')))
    .all();
  if (rows.length === 0) return;
  const { readingSpeed } = readBlogSettingsNow();
  for (const row of rows) {
    const metrics = computeMetrics(row.content, readingSpeed);
    db.update(posts).set({ wordCount: metrics.words, readingTime: metrics.readingTime }).where(eq(posts.id, row.id)).run();
  }
  console.log(`[db] computed reading metrics for ${rows.length} article(s)`);
}

function seedPosts(): void {
  if (db.select({ id: posts.id }).from(posts).limit(1).all().length > 0) return;

  const seedFile = path.join(process.cwd(), 'data', 'seed.json');
  if (!fs.existsSync(seedFile)) return;

  const seed = JSON.parse(fs.readFileSync(seedFile, 'utf8')) as SeedPost[];
  if (!Array.isArray(seed) || seed.length === 0) return;

  const rows = seed.map((p) => {
    const when = p.isoDate ? new Date(p.isoDate) : new Date();
    return {
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt ?? '',
      content: p.content ?? '',
      image: p.image ?? '',
      tags: Array.isArray(p.tags) ? p.tags : [],
      status: 'published' as const,
      publishedAt: when,
      createdAt: when,
      updatedAt: when,
    };
  });

  db.insert(posts).values(rows).run();
  console.log(`[db] seeded ${rows.length} posts`);
}

function seedExperience(): void {
  if (db.select({ id: experience.id }).from(experience).limit(1).all().length > 0) return;
  const rows = experienceData.map((e, i) => ({
    company: e.company,
    client: e.client ?? '',
    clientPeriod: e.clientPeriod ?? '',
    clientOutcomes: e.clientOutcomes ?? [],
    role: e.role,
    period: e.period,
    location: e.location,
    type: e.type,
    current: e.current ?? false,
    outcomes: e.outcomes,
    sortOrder: i,
  }));
  if (rows.length) db.insert(experience).values(rows).run();
  console.log(`[db] seeded ${rows.length} experience`);
}

function seedCapabilities(): void {
  if (db.select({ id: capabilityGroups.id }).from(capabilityGroups).limit(1).all().length > 0) return;
  const rows = capabilitiesData.map((g, i) => ({
    title: g.title,
    blurb: g.blurb,
    items: g.items,
    sortOrder: i,
  }));
  if (rows.length) db.insert(capabilityGroups).values(rows).run();
  console.log(`[db] seeded ${rows.length} capability groups`);
}

function seedCredentials(): void {
  if (db.select({ id: credentials.id }).from(credentials).limit(1).all().length > 0) return;
  const learning = [
    ...certifications.map((c) => ({ ...c, kind: 'certification' as const })),
    ...courses.map((c) => ({ ...c, kind: 'course' as const })),
  ];
  const rows = [
    ...learning.map((c, i) => ({
      kind: c.kind,
      title: c.title,
      issuer: c.issuer,
      badge: c.badge ?? null,
      credentialUrl: c.credentialUrl ?? null,
      org: null,
      year: null,
      detail: null,
      sortOrder: i,
    })),
    ...awards.map((a, i) => ({
      kind: 'award' as const,
      title: a.title,
      issuer: null,
      badge: null,
      credentialUrl: null,
      org: a.org,
      year: a.year,
      detail: a.detail,
      sortOrder: learning.length + i,
    })),
  ];
  if (rows.length) db.insert(credentials).values(rows).run();
  console.log(`[db] seeded ${rows.length} credentials`);
}

function seedProjects(): void {
  if (db.select({ id: projects.id }).from(projects).limit(1).all().length > 0) return;
  const rows = workData.map((w, i) => ({
    slug: w.slug,
    title: w.title,
    year: w.year,
    role: w.role,
    category: w.category,
    summary: w.summary,
    tech: w.tech,
    featured: w.featured,
    image: w.image,
    imageAlt: w.imageAlt,
    links: w.links ?? {},
    problem: w.problem ?? null,
    challenge: w.challenge ?? null,
    approach: w.approach ?? [],
    architectureSummary: w.architecture?.summary ?? null,
    architectureDiagram: w.architecture?.diagram ?? null,
    impact: w.impact ?? [],
    timeline: w.timeline ?? [],
    lessons: w.lessons ?? [],
    screens: w.screens ?? [],
    sortOrder: i,
  }));
  if (rows.length) db.insert(projects).values(rows).run();
  console.log(`[db] seeded ${rows.length} projects`);
}

function seedSkills(): void {
  if (db.select({ id: skills.id }).from(skills).limit(1).all().length > 0) return;
  const rows = skillsData.map((s, i) => ({ name: s.name, category: s.category, sortOrder: i }));
  if (rows.length) db.insert(skills).values(rows).run();
  console.log(`[db] seeded ${rows.length} skills`);
}
