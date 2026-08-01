'use server';

import { revalidatePath } from 'next/cache';
import { getSession } from '@/lib/auth/session';
import {
  createCapability,
  deleteCapability,
  moveCapability,
  updateCapability,
  type CapabilityInput,
} from '@/lib/repositories/capabilities';

export type EntityActionState = { error?: string; ok?: boolean } | null;

function parseStringList(formData: FormData, key: string): string[] {
  try {
    const v = JSON.parse(String(formData.get(key) ?? '[]'));
    return Array.isArray(v) ? v.map((x) => String(x).trim()).filter(Boolean) : [];
  } catch {
    return [];
  }
}

function parse(formData: FormData): CapabilityInput {
  return {
    title: String(formData.get('title') ?? '').trim().slice(0, 120),
    blurb: String(formData.get('blurb') ?? '').trim().slice(0, 300),
    items: parseStringList(formData, 'items'),
  };
}

function revalidate() {
  revalidatePath('/admin/capabilities');
  revalidatePath('/');
}

export async function createCapabilityAction(
  _prev: EntityActionState,
  formData: FormData,
): Promise<EntityActionState> {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized.' };
  const input = parse(formData);
  if (!input.title) return { error: 'Title is required.' };
  await createCapability(input);
  revalidate();
  return { ok: true };
}

export async function updateCapabilityAction(
  id: number,
  _prev: EntityActionState,
  formData: FormData,
): Promise<EntityActionState> {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized.' };
  const input = parse(formData);
  if (!input.title) return { error: 'Title is required.' };
  await updateCapability(id, input);
  revalidate();
  return { ok: true };
}

export async function deleteCapabilityAction(id: number): Promise<void> {
  const session = await getSession();
  if (!session) return;
  await deleteCapability(id);
  revalidate();
}

export async function moveCapabilityAction(id: number, dir: -1 | 1): Promise<void> {
  const session = await getSession();
  if (!session) return;
  await moveCapability(id, dir);
  revalidate();
}
