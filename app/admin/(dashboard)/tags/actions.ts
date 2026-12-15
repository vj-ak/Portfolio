'use server';

import { revalidatePath } from 'next/cache';
import { requireStudioUser } from '@/lib/auth/studio-user';
import { recordActivity } from '@/lib/repositories/activity';
import { deleteTag, listTagCounts, renameTag } from '@/lib/repositories/tags';
import type { TagActionResult } from '@/components/admin/TagsEditor';

const TAG_MAX = 40;

function articles(n: number): string {
  return `${n} ${n === 1 ? 'article' : 'articles'}`;
}

function revalidateAll() {
  revalidatePath('/admin/tags');
  revalidatePath('/admin/articles');
  revalidatePath('/');
  revalidatePath('/writing');
  revalidatePath('/writing/[slug]', 'page');
  revalidatePath('/feed.xml');
  revalidatePath('/sitemap.xml');
}

/** Renames a tag on every article that carries it; renaming onto an existing tag merges the two. */
export async function renameTagAction(oldName: string, newName: string): Promise<TagActionResult> {
  const user = await requireStudioUser('taxonomy.manage');
  const next = newName.trim().slice(0, TAG_MAX);
  if (!next) return { ok: false, error: `A tag needs a name, so “${oldName}” was kept.` };
  if (next === oldName) return { ok: true, message: `“${oldName}” is unchanged.` };

  const tags = await listTagCounts();
  const from = tags.find((t) => t.tag === oldName);
  if (!from) {
    revalidatePath('/admin/tags');
    return { ok: false, error: `No article uses “${oldName}” any more. The list is now up to date.` };
  }
  const merged = tags.some((t) => t.tag === next);

  await renameTag(oldName, next);
  recordActivity({
    actor: user.name,
    action: 'renamed',
    entityType: 'tag',
    entityLabel: next,
    detail: `“${oldName}” → “${next}” on ${articles(from.count)}${merged ? ', merged' : ''}`,
  });
  revalidateAll();
  return {
    ok: true,
    message: merged
      ? `Merged “${oldName}” into “${next}” on ${articles(from.count)}.`
      : `Renamed “${oldName}” to “${next}” on ${articles(from.count)}.`,
  };
}

export async function deleteTagAction(name: string): Promise<TagActionResult> {
  const user = await requireStudioUser('taxonomy.manage');
  const found = (await listTagCounts()).find((t) => t.tag === name);
  if (!found) {
    revalidatePath('/admin/tags');
    return { ok: false, error: `No article uses “${name}” any more. The list is now up to date.` };
  }

  await deleteTag(name);
  recordActivity({
    actor: user.name,
    action: 'deleted',
    entityType: 'tag',
    entityLabel: name,
    detail: `Removed from ${articles(found.count)}`,
  });
  revalidateAll();
  return { ok: true, message: `Deleted “${name}” from ${articles(found.count)}.` };
}
