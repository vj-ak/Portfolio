import 'server-only';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { skills, type SkillRow } from '@/lib/db/schema';

export type SkillInput = {
  name: string;
  category: string;
};

export async function listSkills(): Promise<SkillRow[]> {
  return db.select().from(skills).orderBy(asc(skills.sortOrder), asc(skills.id)).all();
}

export async function getSkillById(id: number): Promise<SkillRow | undefined> {
  return db.select().from(skills).where(eq(skills.id, id)).get();
}

export async function createSkill(input: SkillInput): Promise<SkillRow> {
  const now = new Date();
  const count = db.select({ id: skills.id }).from(skills).all().length;
  return db
    .insert(skills)
    .values({ ...input, sortOrder: count, createdAt: now, updatedAt: now })
    .returning()
    .get();
}

export async function updateSkill(id: number, input: SkillInput): Promise<void> {
  db.update(skills).set({ ...input, updatedAt: new Date() }).where(eq(skills.id, id)).run();
}

export async function deleteSkill(id: number): Promise<void> {
  db.delete(skills).where(eq(skills.id, id)).run();
}

export async function moveSkill(id: number, dir: -1 | 1): Promise<void> {
  const rows = db.select().from(skills).orderBy(asc(skills.sortOrder), asc(skills.id)).all();
  const idx = rows.findIndex((r) => r.id === id);
  const swap = idx + dir;
  if (idx < 0 || swap < 0 || swap >= rows.length) return;
  [rows[idx], rows[swap]] = [rows[swap], rows[idx]];
  rows.forEach((r, i) => db.update(skills).set({ sortOrder: i }).where(eq(skills.id, r.id)).run());
}
