'use server';

import { revalidatePath } from 'next/cache';
import { getSession } from '@/lib/auth/session';
import {
  createCredential,
  deleteCredential,
  moveCredential,
  updateCredential,
  type CredentialInput,
} from '@/lib/repositories/credentials';

export type EntityActionState = { error?: string; ok?: boolean } | null;

function nn(v: FormDataEntryValue | null): string | null {
  const s = String(v ?? '').trim();
  return s || null;
}

function parse(formData: FormData): CredentialInput {
  const kind = String(formData.get('kind') ?? 'certification');
  return {
    kind: kind === 'award' ? 'award' : 'certification',
    title: String(formData.get('title') ?? '').trim().slice(0, 160),
    issuer: nn(formData.get('issuer')),
    badge: nn(formData.get('badge')),
    org: nn(formData.get('org')),
    year: nn(formData.get('year')),
    detail: nn(formData.get('detail')),
  };
}

function revalidate() {
  revalidatePath('/admin/credentials');
  revalidatePath('/');
}

export async function createCredentialAction(
  _prev: EntityActionState,
  formData: FormData,
): Promise<EntityActionState> {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized.' };
  const input = parse(formData);
  if (!input.title) return { error: 'Title is required.' };
  await createCredential(input);
  revalidate();
  return { ok: true };
}

export async function updateCredentialAction(
  id: number,
  _prev: EntityActionState,
  formData: FormData,
): Promise<EntityActionState> {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized.' };
  const input = parse(formData);
  if (!input.title) return { error: 'Title is required.' };
  await updateCredential(id, input);
  revalidate();
  return { ok: true };
}

export async function deleteCredentialAction(id: number): Promise<void> {
  const session = await getSession();
  if (!session) return;
  await deleteCredential(id);
  revalidate();
}

export async function moveCredentialAction(id: number, dir: -1 | 1): Promise<void> {
  const session = await getSession();
  if (!session) return;
  await moveCredential(id, dir);
  revalidate();
}
