import Link from 'next/link';
import { FiArrowLeft } from 'react-icons/fi';
import { getBlogSettings } from '@/lib/blog-settings';
import { CONTENT_TYPE_HINTS, CONTENT_TYPE_LABELS, TEMPLATE_SECTIONS } from '@/lib/studio/content-types';
import { contentTypes } from '@/lib/studio/enums';
import { PageHeader, buttonClass, inputClass, labelText, navLinkClass } from '@/components/studio/ui';
import { PendingSubmit } from '@/components/studio/PendingSubmit';
import { cn } from '@/lib/utils';
import { createArticleAction } from '../actions';

export const metadata = { title: 'New article' };

export const dynamic = 'force-dynamic';

export default async function NewArticlePage() {
  const settings = await getBlogSettings();

  return (
    <div className="space-y-8">
      <Link href="/admin/articles" className={navLinkClass}>
        <FiArrowLeft aria-hidden className="h-4 w-4" />
        Articles
      </Link>
      <PageHeader
        title="New article"
        description="Pick what kind of piece this is. The Studio starts it with a matching outline you can change freely."
      />

      <form action={createArticleAction} className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <div className="space-y-1.5">
            <label htmlFor="new-title" className={labelText}>
              Working title
            </label>
            <input
              id="new-title"
              name="title"
              maxLength={250}
              autoComplete="off"
              placeholder="You can name it later"
              className={cn(inputClass, 'h-11 font-display text-xl')}
            />
          </div>

          <fieldset>
            <legend className={labelText}>Content type</legend>
            <div className="mt-2 border-t border-border">
              {contentTypes.map((type) => {
                const sections = TEMPLATE_SECTIONS[type];
                return (
                  <label
                    key={type}
                    className="flex cursor-pointer items-start gap-3 border-b border-border px-1 py-3 transition-colors hover:bg-surface has-[:checked]:bg-surface"
                  >
                    <input
                      type="radio"
                      name="contentType"
                      value={type}
                      defaultChecked={type === settings.defaultContentType}
                      className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-accent)]"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-ink">{CONTENT_TYPE_LABELS[type]}</span>
                      <span className="block text-sm text-ink-secondary">{CONTENT_TYPE_HINTS[type]}</span>
                      <span className="mt-1 block font-mono text-xs text-ink-muted">
                        {sections.length ? sections.join(' · ') : 'No set outline'}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>

        <div className="lg:col-span-4">
          <div className="space-y-6 lg:sticky lg:top-20">
            <fieldset className="space-y-2">
              <legend className={labelText}>Start with</legend>
              <label className="flex cursor-pointer items-start gap-3 text-sm">
                <input type="radio" name="template" value="outline" defaultChecked className="mt-0.5 h-4 w-4 accent-[var(--color-accent)]" />
                <span>
                  <span className="block text-ink">The outline</span>
                  <span className="block text-ink-secondary">Section headings for the chosen type, ready to fill in.</span>
                </span>
              </label>
              <label className="flex cursor-pointer items-start gap-3 text-sm">
                <input type="radio" name="template" value="blank" className="mt-0.5 h-4 w-4 accent-[var(--color-accent)]" />
                <span>
                  <span className="block text-ink">A blank page</span>
                  <span className="block text-ink-secondary">Nothing but the cursor.</span>
                </span>
              </label>
            </fieldset>
            <PendingSubmit pendingLabel="Creating…" className={buttonClass('primary', 'md', 'w-full')}>
              Create draft
            </PendingSubmit>
            <p className="text-xs text-ink-muted">
              The draft saves itself as you write. Nothing is public until you publish or schedule it.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
