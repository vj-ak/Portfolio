import 'server-only';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { experience, type ExperienceRow } from '@/lib/db/schema';

export type ExperienceInput = {
  company: string;
  client: string;
  clientPeriod: string;
  clientOutcomes: string[];
  role: string;
  period: string;
  location: string;
  type: string;
  current: boolean;
  outcomes: string[];
};

export async function listExperience(): Promise<ExperienceRow[]> {
  return db.select().from(experience).orderBy(asc(experience.sortOrder), asc(experience.id)).all();
}

export async function getExperienceById(id: number): Promise<ExperienceRow | undefined> {
  return db.select().from(experience).where(eq(experience.id, id)).get();
}

export async function createExperience(input: ExperienceInput): Promise<ExperienceRow> {
  const now = new Date();
  const count = db.select({ id: experience.id }).from(experience).all().length;
  return db
    .insert(experience)
    .values({ ...input, sortOrder: count, createdAt: now, updatedAt: now })
    .returning()
    .get();
}

export async function updateExperience(id: number, input: ExperienceInput): Promise<void> {
  db.update(experience).set({ ...input, updatedAt: new Date() }).where(eq(experience.id, id)).run();
}

export async function deleteExperience(id: number): Promise<void> {
  db.delete(experience).where(eq(experience.id, id)).run();
}

export async function moveExperience(id: number, dir: -1 | 1): Promise<void> {
  const rows = db.select().from(experience).orderBy(asc(experience.sortOrder), asc(experience.id)).all();
  const idx = rows.findIndex((r) => r.id === id);
  const swap = idx + dir;
  if (idx < 0 || swap < 0 || swap >= rows.length) return;
  [rows[idx], rows[swap]] = [rows[swap], rows[idx]];
  rows.forEach((r, i) => db.update(experience).set({ sortOrder: i }).where(eq(experience.id, r.id)).run());
}
