'use server';

import { revalidatePath } from 'next/cache';
import { getSession } from '@/lib/auth/session';
import {
  createSkill,
  deleteSkill,
  moveSkill,
  updateSkill,
  type SkillInput,
} from '@/lib/repositories/skills';

export type EntityActionState = { error?: string; ok?: boolean } | null;

function parse(formData: FormData): SkillInput {
  return {
    name: String(formData.get('name') ?? '').trim().slice(0, 60),
    category: String(formData.get('category') ?? '').trim().slice(0, 60),
  };
}

function revalidate() {
  revalidatePath('/admin/skills');
  revalidatePath('/');
}

export async function createSkillAction(
  _prev: EntityActionState,
  formData: FormData,
): Promise<EntityActionState> {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized.' };
  const input = parse(formData);
  if (!input.name) return { error: 'Name is required.' };
  await createSkill(input);
  revalidate();
  return { ok: true };
}

export async function updateSkillAction(
  id: number,
  _prev: EntityActionState,
  formData: FormData,
): Promise<EntityActionState> {
  const session = await getSession();
  if (!session) return { error: 'Unauthorized.' };
  const input = parse(formData);
  if (!input.name) return { error: 'Name is required.' };
  await updateSkill(id, input);
  revalidate();
  return { ok: true };
}

export async function deleteSkillAction(id: number): Promise<void> {
  const session = await getSession();
  if (!session) return;
  await deleteSkill(id);
  revalidate();
}

export async function moveSkillAction(id: number, dir: -1 | 1): Promise<void> {
  const session = await getSession();
  if (!session) return;
  await moveSkill(id, dir);
  revalidate();
}
