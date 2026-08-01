'use client';

import { useActionState, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiLoader } from 'react-icons/fi';
import { StringListField } from './StringListField';
import { PairListField } from './PairListField';
import { NodeListField } from './NodeListField';
import { slugify } from '@/lib/utils';
import { inputClass, labelClass, btnPrimary } from './ui';

type State = { error?: string; ok?: boolean } | null;

type Initial = {
  title: string;
  slug: string;
  year: string;
  role: string;
  category: string;
  summary: string;
  tech: string[];
  featured: boolean;
  image: string;
  imageAlt: string;
  linksGithub: string;
  linksLive: string;
  problem: string;
  challenge: string;
  approach: string[];
  architectureSummary: string;
  pipeline: { label: string; sub?: string; kind?: string }[];
  stores: Record<string, string>[];
  impact: Record<string, string>[];
  timeline: Record<string, string>[];
  lessons: string[];
  screens: Record<string, string>[];
};

const EMPTY: Initial = {
  title: '',
  slug: '',
  year: '',
  role: '',
  category: '',
  summary: '',
  tech: [],
  featured: false,
  image: '',
  imageAlt: '',
  linksGithub: '',
  linksLive: '',
  problem: '',
  challenge: '',
  approach: [],
  architectureSummary: '',
  pipeline: [],
  stores: [],
  impact: [],
  timeline: [],
  lessons: [],
  screens: [],
};

export function ProjectForm({
  action,
  initial,
  submitLabel = 'Save',
}: {
  action: (s: State, fd: FormData) => Promise<State>;
  initial?: Partial<Initial>;
  submitLabel?: string;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<State, FormData>(action, null);
  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state, router]);

  const v: Initial = { ...EMPTY, ...initial };
  const [title, setTitle] = useState(v.title);
  const [slug, setSlug] = useState(v.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(v.slug));

  return (
    <form action={formAction} className="space-y-6">
      {state?.error && <p className="text-caption text-red-600 dark:text-red-400">{state.error}</p>}
      {state?.ok && <p className="text-caption text-green-700 dark:text-green-400">Saved.</p>}

      <div className="grid gap-3 sm:grid-cols-2">
        <input
          name="title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (!slugTouched) setSlug(slugify(e.target.value));
          }}
          placeholder="Title"
          className={inputClass}
        />
        <input
          name="slug"
          value={slug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(e.target.value);
          }}
          placeholder="slug"
          className={inputClass}
        />
        <input name="year" defaultValue={v.year} placeholder="Year" className={inputClass} />
        <input name="role" defaultValue={v.role} placeholder="Role" className={inputClass} />
        <input name="category" defaultValue={v.category} placeholder="Category" className={inputClass} />
        <label className="flex items-center gap-2 text-caption text-ink-secondary">
          <input
            type="checkbox"
            name="featured"
            defaultChecked={v.featured}
            className="h-4 w-4 accent-[var(--color-accent)]"
          />
          Featured on homepage
        </label>
      </div>

      <div>
        <label className={labelClass}>Summary</label>
        <textarea name="summary" defaultValue={v.summary} rows={2} className={`mt-1.5 ${inputClass}`} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <input name="image" defaultValue={v.image} placeholder="Cover image URL (/media/…)" className={inputClass} />
        <input name="imageAlt" defaultValue={v.imageAlt} placeholder="Cover image alt text" className={inputClass} />
        <input name="linksGithub" defaultValue={v.linksGithub} placeholder="GitHub URL" className={inputClass} />
        <input name="linksLive" defaultValue={v.linksLive} placeholder="Live URL" className={inputClass} />
      </div>

      <StringListField name="tech" label="Tech" initial={v.tech} placeholder="Technology" />

      <details className="rounded-lg border border-border bg-surface p-4">
        <summary className={`cursor-pointer ${labelClass}`}>Case study</summary>
        <div className="mt-4 space-y-4">
          <div>
            <label className={labelClass}>Problem</label>
            <textarea name="problem" defaultValue={v.problem} rows={3} className={`mt-1.5 ${inputClass}`} />
          </div>
          <div>
            <label className={labelClass}>Challenge</label>
            <textarea name="challenge" defaultValue={v.challenge} rows={3} className={`mt-1.5 ${inputClass}`} />
          </div>
          <StringListField name="approach" label="Approach" initial={v.approach} placeholder="Approach point" />
          <StringListField name="lessons" label="Lessons" initial={v.lessons} placeholder="Lesson learned" />
        </div>
      </details>

      <details className="rounded-lg border border-border bg-surface p-4">
        <summary className={`cursor-pointer ${labelClass}`}>Architecture</summary>
        <div className="mt-4 space-y-4">
          <div>
            <label className={labelClass}>Summary</label>
            <textarea
              name="architectureSummary"
              defaultValue={v.architectureSummary}
              rows={2}
              className={`mt-1.5 ${inputClass}`}
            />
          </div>
          <NodeListField name="pipeline" label="Pipeline nodes" initial={v.pipeline} />
          <PairListField
            name="stores"
            label="Data stores"
            fields={[
              { key: 'label', label: 'Label' },
              { key: 'sub', label: 'Sub-label' },
            ]}
            initial={v.stores}
          />
        </div>
      </details>

      <details className="rounded-lg border border-border bg-surface p-4">
        <summary className={`cursor-pointer ${labelClass}`}>Impact, timeline & screenshots</summary>
        <div className="mt-4 space-y-4">
          <PairListField
            name="impact"
            label="Impact metrics"
            fields={[
              { key: 'value', label: 'Value' },
              { key: 'label', label: 'Label' },
            ]}
            initial={v.impact}
          />
          <PairListField
            name="timeline"
            label="Timeline"
            fields={[
              { key: 'phase', label: 'Phase' },
              { key: 'detail', label: 'Detail' },
            ]}
            initial={v.timeline}
          />
          <PairListField
            name="screens"
            label="Screenshots"
            fields={[
              { key: 'src', label: 'Image URL' },
              { key: 'alt', label: 'Alt text' },
              { key: 'caption', label: 'Caption' },
            ]}
            initial={v.screens}
          />
        </div>
      </details>

      <button type="submit" disabled={pending} className={btnPrimary}>
        {pending && <FiLoader className="h-4 w-4 animate-spin" />}
        {submitLabel}
      </button>
    </form>
  );
}
