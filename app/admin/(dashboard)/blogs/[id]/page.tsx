import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FiArrowLeft } from 'react-icons/fi';
import { PostForm } from '@/components/admin/PostForm';
import { getPostById } from '@/lib/repositories/posts';
import { listCategories } from '@/lib/repositories/categories';
import { listMedia } from '@/lib/repositories/media';
import { listRevisions } from '@/lib/repositories/revisions';
import { getAutosave } from '@/lib/repositories/autosaves';
import {
  autosaveAction,
  deletePostAction,
  discardAutosaveAction,
  duplicatePostAction,
  restoreRevisionAction,
  updatePostAction,
} from '../actions';

export const dynamic = 'force-dynamic';

const whenFmt = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

const dateFmt = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

function toDatetimeLocal(d: Date | null): string {
  if (!d) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  const postId = Number(id);
  const post = Number.isFinite(postId) ? await getPostById(postId) : undefined;
  if (!post) notFound();

  const [categories, media, revisionRows, autosaveRow] = await Promise.all([
    listCategories(),
    listMedia(),
    listRevisions(post.id),
    getAutosave(post.id),
  ]);

  const revisions = revisionRows.map((r) => ({
    id: r.id,
    label: r.label,
    when: whenFmt.format(r.createdAt),
  }));

  const autosave =
    autosaveRow && autosaveRow.updatedAt.getTime() > post.updatedAt.getTime()
      ? { snapshot: autosaveRow.snapshot, when: whenFmt.format(autosaveRow.updatedAt) }
      : null;

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin/blogs"
          className="inline-flex items-center gap-2 text-caption font-mono uppercase tracking-wider text-ink-secondary transition-colors hover:text-ink"
        >
          <FiArrowLeft className="h-4 w-4" />
          Blogs
        </Link>
        <h1 className="mt-4 font-display text-h2 text-ink">Edit post</h1>
      </div>
      <PostForm
        action={updatePostAction.bind(null, post.id)}
        submitLabel="Save changes"
        postId={post.id}
        postSlug={post.slug}
        deleteAction={deletePostAction.bind(null, post.id)}
        duplicateAction={duplicatePostAction.bind(null, post.id)}
        autosaveAction={autosaveAction}
        discardAutosaveAction={discardAutosaveAction}
        restoreRevisionAction={restoreRevisionAction}
        saved={saved === '1'}
        publishedLabel={dateFmt.format(post.publishedAt ?? post.createdAt)}
        updatedLabel={whenFmt.format(post.updatedAt)}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        mediaItems={media.map((m) => ({ filename: m.filename, originalName: m.originalName, alt: m.alt }))}
        autosave={autosave}
        revisions={revisions}
        initial={{
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          content: post.content,
          image: post.image,
          tags: post.tags.join(', '),
          status: post.status,
          pinned: post.pinned,
          categoryId: post.categoryId != null ? String(post.categoryId) : '',
          scheduledFor: toDatetimeLocal(post.scheduledFor),
          seoTitle: post.seoTitle ?? '',
          seoDescription: post.seoDescription ?? '',
          ogImage: post.ogImage ?? '',
        }}
      />
    </div>
  );
}
