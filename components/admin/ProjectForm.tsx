'use client';

import { useActionState, useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { FiCheckCircle, FiChevronDown } from 'react-icons/fi';
import { Notice, buttonClass } from '@/components/studio/ui';
import { StringListField } from './StringListField';
import { PairListField } from './PairListField';
import { NodeListField } from './NodeListField';
import { slugify } from '@/lib/utils';
import { inputClass, labelClass } from './ui';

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

function Disclosure({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group border-t border-border pt-4">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-ink transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
        {title}
        <FiChevronDown aria-hidden className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="mt-4 space-y-4">{children}</div>
    </details>
  );
}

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
      {state?.error && <Notice tone="error">{state.error}</Notice>}

      <div className="grid gap-3 sm:grid-cols-2">
        <input
          name="title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (!slugTouched) setSlug(slugify(e.target.value));
          }}
          placeholder="Title"
          aria-label="Title"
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
          aria-label="Slug"
          spellCheck={false}
          className={`${inputClass} font-mono`}
        />
        <input name="year" defaultValue={v.year} placeholder="Year" aria-label="Year" className={inputClass} />
        <input name="role" defaultValue={v.role} placeholder="Role" aria-label="Role" className={inputClass} />
        <input name="category" defaultValue={v.category} placeholder="Category" aria-label="Category" className={inputClass} />
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink">
          <input
            type="checkbox"
            name="featured"
            defaultChecked={v.featured}
            className="h-4 w-4 shrink-0 cursor-pointer rounded-sm"
          />
          Featured on homepage
        </label>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="project-summary" className={labelClass}>
          Summary
        </label>
        <textarea id="project-summary" name="summary" defaultValue={v.summary} rows={2} className={inputClass} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <input
          name="image"
          defaultValue={v.image}
          placeholder="Cover image URL (/media/…)"
          aria-label="Cover image URL"
          className={inputClass}
        />
        <input
          name="imageAlt"
          defaultValue={v.imageAlt}
          placeholder="Cover image alt text"
          aria-label="Cover image alt text"
          className={inputClass}
        />
        <input name="linksGithub" defaultValue={v.linksGithub} placeholder="GitHub URL" aria-label="GitHub URL" className={inputClass} />
        <input name="linksLive" defaultValue={v.linksLive} placeholder="Live URL" aria-label="Live URL" className={inputClass} />
      </div>

      <StringListField name="tech" label="Tech" initial={v.tech} placeholder="Technology" />

      <Disclosure title="Case study">
        <div className="space-y-1.5">
          <label htmlFor="project-problem" className={labelClass}>
            Problem
          </label>
          <textarea id="project-problem" name="problem" defaultValue={v.problem} rows={3} className={inputClass} />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="project-challenge" className={labelClass}>
            Challenge
          </label>
          <textarea id="project-challenge" name="challenge" defaultValue={v.challenge} rows={3} className={inputClass} />
        </div>
        <StringListField name="approach" label="Approach" initial={v.approach} placeholder="Approach point" />
        <StringListField name="lessons" label="Lessons" initial={v.lessons} placeholder="Lesson learned" />
      </Disclosure>

      <Disclosure title="Architecture">
        <div className="space-y-1.5">
          <label htmlFor="project-architecture-summary" className={labelClass}>
            Summary
          </label>
          <textarea
            id="project-architecture-summary"
            name="architectureSummary"
            defaultValue={v.architectureSummary}
            rows={2}
            className={inputClass}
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
      </Disclosure>

      <Disclosure title="Impact, timeline and screenshots">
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
      </Disclosure>

      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
        <button
          type="submit"
          aria-disabled={pending || undefined}
          onClick={(event) => {
            if (pending) event.preventDefault();
          }}
          className={buttonClass('primary')}
        >
          {pending ? 'Saving…' : submitLabel}
        </button>
        <p role="status" className="inline-flex items-center gap-1.5 text-sm text-ink-secondary">
          {state?.ok && !pending && (
            <>
              <FiCheckCircle aria-hidden className="h-4 w-4 shrink-0" />
              Saved.
            </>
          )}
        </p>
      </div>
    </form>
  );
}
