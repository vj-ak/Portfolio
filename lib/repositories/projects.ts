import 'server-only';
import { cache } from 'react';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { projects, type ProjectRow } from '@/lib/db/schema';
import type { ArchitectureDiagram, Metric, WorkItem } from '@/lib/types';

export type ProjectInput = {
  slug: string;
  title: string;
  year: string;
  role: string;
  category: string;
  summary: string;
  tech: string[];
  featured: boolean;
  image: string;
  imageAlt: string;
  links: { github?: string; live?: string };
  problem: string | null;
  challenge: string | null;
  approach: string[];
  architectureSummary: string | null;
  architectureDiagram: ArchitectureDiagram | null;
  impact: Metric[];
  timeline: { phase: string; detail: string }[];
  lessons: string[];
  screens: { src: string; alt: string; caption: string }[];
};

export function toWorkItem(row: ProjectRow): WorkItem {
  return {
    slug: row.slug,
    title: row.title,
    year: row.year,
    role: row.role,
    category: row.category,
    summary: row.summary,
    tech: row.tech,
    featured: row.featured,
    image: row.image,
    imageAlt: row.imageAlt,
    links: row.links && (row.links.github || row.links.live) ? row.links : undefined,
    problem: row.problem ?? undefined,
    challenge: row.challenge ?? undefined,
    approach: row.approach.length ? row.approach : undefined,
    architecture: row.architectureSummary
      ? { summary: row.architectureSummary, diagram: row.architectureDiagram ?? undefined }
      : undefined,
    impact: row.impact.length ? row.impact : undefined,
    timeline: row.timeline.length ? row.timeline : undefined,
    lessons: row.lessons.length ? row.lessons : undefined,
    screens: row.screens.length ? row.screens : undefined,
  };
}

export const getProjects = cache(async (): Promise<WorkItem[]> => {
  const rows = db.select().from(projects).orderBy(asc(projects.sortOrder), asc(projects.id)).all();
  return rows.map(toWorkItem);
});

export async function getFeaturedProjects(): Promise<WorkItem[]> {
  const rows = db
    .select()
    .from(projects)
    .where(eq(projects.featured, true))
    .orderBy(asc(projects.sortOrder), asc(projects.id))
    .all();
  return rows.map(toWorkItem);
}

export async function getProject(slug: string): Promise<WorkItem | undefined> {
  const row = db.select().from(projects).where(eq(projects.slug, slug)).get();
  return row ? toWorkItem(row) : undefined;
}

export async function listProjects(): Promise<ProjectRow[]> {
  return db.select().from(projects).orderBy(asc(projects.sortOrder), asc(projects.id)).all();
}

export async function getProjectById(id: number): Promise<ProjectRow | undefined> {
  return db.select().from(projects).where(eq(projects.id, id)).get();
}

export async function projectSlugExists(slug: string, exceptId?: number): Promise<boolean> {
  const row = db.select({ id: projects.id }).from(projects).where(eq(projects.slug, slug)).get();
  if (!row) return false;
  return exceptId ? row.id !== exceptId : true;
}

export async function createProject(input: ProjectInput): Promise<ProjectRow> {
  const now = new Date();
  const count = db.select({ id: projects.id }).from(projects).all().length;
  return db
    .insert(projects)
    .values({ ...input, sortOrder: count, createdAt: now, updatedAt: now })
    .returning()
    .get();
}

export async function updateProject(id: number, input: ProjectInput): Promise<void> {
  db.update(projects).set({ ...input, updatedAt: new Date() }).where(eq(projects.id, id)).run();
}

export async function deleteProject(id: number): Promise<void> {
  db.delete(projects).where(eq(projects.id, id)).run();
}

export async function moveProject(id: number, dir: -1 | 1): Promise<void> {
  const rows = db.select().from(projects).orderBy(asc(projects.sortOrder), asc(projects.id)).all();
  const idx = rows.findIndex((r) => r.id === id);
  const swap = idx + dir;
  if (idx < 0 || swap < 0 || swap >= rows.length) return;
  [rows[idx], rows[swap]] = [rows[swap], rows[idx]];
  rows.forEach((r, i) => db.update(projects).set({ sortOrder: i }).where(eq(projects.id, r.id)).run());
}
