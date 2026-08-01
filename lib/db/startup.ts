import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { db } from './index';
import { posts, experience, capabilityGroups, credentials, projects, skills } from './schema';
import { experience as experienceData } from '@/lib/data/experience';
import { capabilities as capabilitiesData } from '@/lib/data/capabilities';
import { certifications, awards } from '@/lib/data/credentials';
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

  migrate(db, { migrationsFolder: path.join(process.cwd(), 'drizzle') });

  seedPosts();
  seedExperience();
  seedCapabilities();
  seedCredentials();
  seedProjects();
  seedSkills();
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
  const rows = [
    ...certifications.map((c, i) => ({
      kind: 'certification' as const,
      title: c.title,
      issuer: c.issuer,
      badge: c.badge ?? null,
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
      org: a.org,
      year: a.year,
      detail: a.detail,
      sortOrder: certifications.length + i,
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
