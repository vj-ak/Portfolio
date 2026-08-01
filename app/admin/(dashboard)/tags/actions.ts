'use server';

import { revalidatePath } from 'next/cache';
import { getSession } from '@/lib/auth/session';
import { deleteTag, renameTag } from '@/lib/repositories/tags';

function revalidateAll() {
  revalidatePath('/admin/tags');
  revalidatePath('/admin/blogs');
  revalidatePath('/');
  revalidatePath('/writing');
  revalidatePath('/feed.xml');
  revalidatePath('/sitemap.xml');
}

export async function renameTagAction(oldName: string, newName: string): Promise<void> {
  const session = await getSession();
  if (!session) return;
  const next = newName.trim().slice(0, 40);
  if (!next || next === oldName) return;
  await renameTag(oldName, next);
  revalidateAll();
}

export async function deleteTagAction(name: string): Promise<void> {
  const session = await getSession();
  if (!session) return;
  await deleteTag(name);
  revalidateAll();
}
