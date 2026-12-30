import 'server-only';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { credentials, type CredentialRow, type CredentialKind } from '@/lib/db/schema';

export type CredentialInput = {
  kind: CredentialKind;
  title: string;
  issuer: string | null;
  badge: string | null;
  credentialUrl: string | null;
  org: string | null;
  year: string | null;
  detail: string | null;
};

export async function listCredentials(): Promise<CredentialRow[]> {
  return db.select().from(credentials).orderBy(asc(credentials.sortOrder), asc(credentials.id)).all();
}

export async function getCredentialsGrouped(): Promise<{
  certifications: CredentialRow[];
  courses: CredentialRow[];
  awards: CredentialRow[];
}> {
  const all = await listCredentials();
  return {
    certifications: all.filter((c) => c.kind === 'certification'),
    courses: all.filter((c) => c.kind === 'course'),
    awards: all.filter((c) => c.kind === 'award'),
  };
}

export async function getCredentialById(id: number): Promise<CredentialRow | undefined> {
  return db.select().from(credentials).where(eq(credentials.id, id)).get();
}

export async function createCredential(input: CredentialInput): Promise<CredentialRow> {
  const now = new Date();
  const count = db.select({ id: credentials.id }).from(credentials).all().length;
  return db
    .insert(credentials)
    .values({ ...input, sortOrder: count, createdAt: now, updatedAt: now })
    .returning()
    .get();
}

export async function updateCredential(id: number, input: CredentialInput): Promise<void> {
  db.update(credentials).set({ ...input, updatedAt: new Date() }).where(eq(credentials.id, id)).run();
}

export async function deleteCredential(id: number): Promise<void> {
  db.delete(credentials).where(eq(credentials.id, id)).run();
}

export async function moveCredential(id: number, dir: -1 | 1): Promise<void> {
  const rows = db
    .select()
    .from(credentials)
    .orderBy(asc(credentials.sortOrder), asc(credentials.id))
    .all();
  const idx = rows.findIndex((r) => r.id === id);
  const swap = idx + dir;
  if (idx < 0 || swap < 0 || swap >= rows.length) return;
  [rows[idx], rows[swap]] = [rows[swap], rows[idx]];
  rows.forEach((r, i) => db.update(credentials).set({ sortOrder: i }).where(eq(credentials.id, r.id)).run());
}
