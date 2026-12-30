'use server';

import { revalidatePath } from 'next/cache';
import { getSession } from '@/lib/auth/session';
import { parseCredential } from '@/lib/validation/credential';
import {
  createCredential,
  deleteCredential,
  moveCredential,
  updateCredential,
} from '@/lib/repositories/credentials';

export type EntityActionState = { error?: string; ok?: boolean } | null;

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
  const input = parseCredential(formData);
  if ('error' in input) return input;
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
  const input = parseCredential(formData);
  if ('error' in input) return input;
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
