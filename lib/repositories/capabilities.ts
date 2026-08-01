import 'server-only';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { capabilityGroups, type CapabilityGroupRow } from '@/lib/db/schema';

export type CapabilityInput = {
  title: string;
  blurb: string;
  items: string[];
};

export async function listCapabilities(): Promise<CapabilityGroupRow[]> {
  return db
    .select()
    .from(capabilityGroups)
    .orderBy(asc(capabilityGroups.sortOrder), asc(capabilityGroups.id))
    .all();
}

export async function getCapabilityById(id: number): Promise<CapabilityGroupRow | undefined> {
  return db.select().from(capabilityGroups).where(eq(capabilityGroups.id, id)).get();
}

export async function createCapability(input: CapabilityInput): Promise<CapabilityGroupRow> {
  const now = new Date();
  const count = db.select({ id: capabilityGroups.id }).from(capabilityGroups).all().length;
  return db
    .insert(capabilityGroups)
    .values({ ...input, sortOrder: count, createdAt: now, updatedAt: now })
    .returning()
    .get();
}

export async function updateCapability(id: number, input: CapabilityInput): Promise<void> {
  db.update(capabilityGroups)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(capabilityGroups.id, id))
    .run();
}

export async function deleteCapability(id: number): Promise<void> {
  db.delete(capabilityGroups).where(eq(capabilityGroups.id, id)).run();
}

export async function moveCapability(id: number, dir: -1 | 1): Promise<void> {
  const rows = db
    .select()
    .from(capabilityGroups)
    .orderBy(asc(capabilityGroups.sortOrder), asc(capabilityGroups.id))
    .all();
  const idx = rows.findIndex((r) => r.id === id);
  const swap = idx + dir;
  if (idx < 0 || swap < 0 || swap >= rows.length) return;
  [rows[idx], rows[swap]] = [rows[swap], rows[idx]];
  rows.forEach((r, i) =>
    db.update(capabilityGroups).set({ sortOrder: i }).where(eq(capabilityGroups.id, r.id)).run(),
  );
}
