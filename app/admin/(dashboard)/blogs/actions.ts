'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { ZodError } from 'zod';
import { getSession } from '@/lib/auth/session';
import { postFormSchema } from '@/lib/validation/post';
import { sanitizePostHtml } from '@/lib/sanitize';
import {
  createPost,
  deletePost,
  duplicatePost,
  getPostById,
  slugExists,
  updatePost,
} from '@/lib/repositories/posts';
import { getRevision } from '@/lib/repositories/revisions';
import { clearAutosave, upsertAutosave } from '@/lib/repositories/autosaves';
import type { PostActionState } from '@/lib/admin';
import type { PostSnapshot } from '@/lib/post-types';

function fieldErrorsFrom(error: ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === 'string' && !out[key]) out[key] = issue.message;
  }
  return out;
}

function parseForm(formData: FormData) {
  const tags = String(formData.get('tags') ?? '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  return postFormSchema.safeParse({
    title: formData.get('title'),
    slug: formData.get('slug'),
    excerpt: formData.get('excerpt') ?? '',
    content: formData.get('content') ?? '',
    image: formData.get('image') ?? '',
    tags,
    status: formData.get('status') ?? 'draft',
    seoTitle: formData.get('seoTitle') ?? undefined,
    seoDescription: formData.get('seoDescription') ?? undefined,
    ogImage: formData.get('ogImage') ?? undefined,
  });
}

function parseCategoryId(formData: FormData): number | null {
  const raw = formData.get('categoryId');
  if (!raw || String(raw).trim() === '') return null;
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function parseScheduledFor(formData: FormData): Date | null {
  const raw = String(formData.get('scheduledFor') ?? '').trim();
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

// "Save draft" submits intent=draft and must never publish, regardless of the status select.
function draftIntent(formData: FormData, selected: PostSnapshot['status']): PostSnapshot['status'] {
  return String(formData.get('intent') ?? '') === 'draft' ? 'draft' : selected;
}

function formToSnapshot(formData: FormData): PostSnapshot {
  const tags = String(formData.get('tags') ?? '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
  return {
    title: String(formData.get('title') ?? ''),
    slug: String(formData.get('slug') ?? ''),
    excerpt: String(formData.get('excerpt') ?? ''),
    content: String(formData.get('content') ?? ''),
    image: String(formData.get('image') ?? ''),
    tags,
    status: String(formData.get('status') ?? 'draft') as PostSnapshot['status'],
    pinned: formData.get('pinned') === 'on',
    categoryId: parseCategoryId(formData),
    scheduledFor: String(formData.get('scheduledFor') ?? '').trim() || null,
    seoTitle: String(formData.get('seoTitle') ?? ''),
    seoDescription: String(formData.get('seoDescription') ?? ''),
    ogImage: String(formData.get('ogImage') ?? ''),
  };
}

function revalidatePublic(slug?: string) {
  revalidatePath('/');
  revalidatePath('/writing');
  if (slug) revalidatePath(`/writing/${slug}`);
  revalidatePath('/feed.xml');
  revalidatePath('/sitemap.xml');
}

export async function createPostAction(
  _prev: PostActionState,
  formData: FormData,
): Promise<PostActionState> {
  const session = await getSession();
  if (!session) redirect('/admin/login');

  const parsed = parseForm(formData);
  if (!parsed.success) {
    return { error: 'Please fix the errors below.', fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const data = parsed.data;
  if (await slugExists(data.slug)) {
    return { error: 'That slug is already in use.', fieldErrors: { slug: 'Slug must be unique' } };
  }

  const post = await createPost({
    ...data,
    status: draftIntent(formData, data.status),
    pinned: formData.get('pinned') === 'on',
    categoryId: parseCategoryId(formData),
    scheduledFor: draftIntent(formData, data.status) === 'scheduled' ? parseScheduledFor(formData) : null,
    content: sanitizePostHtml(data.content),
  });
  revalidatePublic(post.slug);
  redirect(`/admin/blogs/${post.id}?saved=1`);
}

export async function updatePostAction(
  id: number,
  _prev: PostActionState,
  formData: FormData,
): Promise<PostActionState> {
  const session = await getSession();
  if (!session) redirect('/admin/login');

  const existing = await getPostById(id);
  if (!existing) return { error: 'Post not found.' };

  const parsed = parseForm(formData);
  if (!parsed.success) {
    return { error: 'Please fix the errors below.', fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const data = parsed.data;
  if (await slugExists(data.slug, id)) {
    return { error: 'That slug is already in use.', fieldErrors: { slug: 'Slug must be unique' } };
  }

  const post = await updatePost(id, {
    ...data,
    status: draftIntent(formData, data.status),
    pinned: formData.get('pinned') === 'on',
    categoryId: parseCategoryId(formData),
    scheduledFor: draftIntent(formData, data.status) === 'scheduled' ? parseScheduledFor(formData) : null,
    content: sanitizePostHtml(data.content),
  });
  await clearAutosave(id);
  revalidatePublic(post?.slug);
  if (existing.slug !== post?.slug) revalidatePath(`/writing/${existing.slug}`);
  redirect(`/admin/blogs/${id}?saved=1`);
}

export async function deletePostAction(id: number): Promise<void> {
  const session = await getSession();
  if (!session) redirect('/admin/login');

  const existing = await getPostById(id);
  await deletePost(id);
  revalidatePublic(existing?.slug);
  redirect('/admin/blogs');
}

export async function autosaveAction(id: number, formData: FormData): Promise<void> {
  const session = await getSession();
  if (!session) return;
  await upsertAutosave(id, formToSnapshot(formData));
}

export async function discardAutosaveAction(id: number): Promise<void> {
  const session = await getSession();
  if (!session) return;
  await clearAutosave(id);
  revalidatePath(`/admin/blogs/${id}`);
}

export async function restoreRevisionAction(postId: number, revisionId: number): Promise<void> {
  const session = await getSession();
  if (!session) redirect('/admin/login');

  const rev = await getRevision(revisionId);
  if (!rev || rev.postId !== postId) redirect(`/admin/blogs/${postId}`);

  const s = rev.snapshot;
  const post = await updatePost(postId, {
    slug: s.slug,
    title: s.title,
    excerpt: s.excerpt,
    content: sanitizePostHtml(s.content),
    image: s.image,
    tags: s.tags,
    status: s.status,
    pinned: s.pinned,
    categoryId: s.categoryId,
    scheduledFor: s.scheduledFor ? new Date(s.scheduledFor) : null,
    seoTitle: s.seoTitle || null,
    seoDescription: s.seoDescription || null,
    ogImage: s.ogImage || null,
  });
  await clearAutosave(postId);
  revalidatePublic(post?.slug);
  redirect(`/admin/blogs/${postId}?saved=1`);
}

export async function duplicatePostAction(id: number): Promise<void> {
  const session = await getSession();
  if (!session) redirect('/admin/login');
  const copy = await duplicatePost(id);
  revalidatePath('/admin/blogs');
  redirect(copy ? `/admin/blogs/${copy.id}` : '/admin/blogs');
}
