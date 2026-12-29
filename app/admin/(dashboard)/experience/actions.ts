'use server';

import { revalidatePath } from 'next/cache';
import { getSession } from '@/lib/auth/session';
import {
  createExperience,
  deleteExperience,
  moveExperience,
  updateExperience,
  type ExperienceInput,
} from '@/lib/repositories/experience';

export type EntityActionState = { error?: string; ok?: boolean } | null;

function parseStringList(formData: FormData, key: string): string[] {
  try {
    const v = JSON.parse(String(formData.get(key) ?? '[]'));
    return Array.isArray(v) ? v.map((x) => String(x).trim()).filter(Boolean) : [];
  } catch {
    return [];
  }
}

function parse(formData: FormData): ExperienceInput {
  return {
    company: String(formData.get('company') ?? '').trim().slice(0, 120),
    client: String(formData.get('client') ?? '').trim().slice(0, 120),
    clientPeriod: String(formData.get('clientPeriod') ?? '').trim().slice(0, 80),
    clientOutcomes: parseStringList(formData, 'clientOutcomes'),
    role: String(formData.get('role') ?? '').trim().slice(0, 120),
    period: String(formData.get('period') ?? '').trim().slice(0, 80),
    location: String(formData.get('location') ?? '').trim().slice(0, 80),
    type: String(formData.get('type') ?? '').trim().slice(0, 60),
    current: formData.get('current') === 'on',
    outcomes: parseStringList(formData, 'outcomes'),
  };
}

function revalidate() {
  revalidatePath('/admin/experience');
  revalidatePath('/');
}

export async function createExperienceAction(
  _prev: EntityActionState,
  formData: FormData,
): Promise<EntityActionState> {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized.' };
  const input = parse(formData);
  if (!input.company || !input.role) return { error: 'Company and role are required.' };
  await createExperience(input);
  revalidate();
  return { ok: true };
}

export async function updateExperienceAction(
  id: number,
  _prev: EntityActionState,
  formData: FormData,
): Promise<EntityActionState> {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized.' };
  const input = parse(formData);
  if (!input.company || !input.role) return { error: 'Company and role are required.' };
  await updateExperience(id, input);
  revalidate();
  return { ok: true };
}

export async function deleteExperienceAction(id: number): Promise<void> {
  const session = await getSession();
  if (!session) return;
  await deleteExperience(id);
  revalidate();
}

export async function moveExperienceAction(id: number, dir: -1 | 1): Promise<void> {
  const session = await getSession();
  if (!session) return;
  await moveExperience(id, dir);
  revalidate();
}
