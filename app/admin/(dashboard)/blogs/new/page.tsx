import Link from 'next/link';
import { FiArrowLeft } from 'react-icons/fi';
import { PostForm } from '@/components/admin/PostForm';
import { listCategories } from '@/lib/repositories/categories';
import { listMedia } from '@/lib/repositories/media';
import { createPostAction } from '../actions';

export const dynamic = 'force-dynamic';

export default async function NewPostPage() {
  const [categories, media] = await Promise.all([listCategories(), listMedia()]);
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
        <h1 className="mt-4 font-display text-h2 text-ink">New post</h1>
      </div>
      <PostForm
        action={createPostAction}
        submitLabel="Create post"
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        mediaItems={media.map((m) => ({ filename: m.filename, originalName: m.originalName, alt: m.alt }))}
      />
    </div>
  );
}
