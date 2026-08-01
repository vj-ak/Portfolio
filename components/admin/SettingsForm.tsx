'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FiLoader } from 'react-icons/fi';
import type { SiteSettings } from '@/lib/settings-types';

type SettingsActionState = { error?: string; ok?: boolean } | null;

const inputClass =
  'w-full rounded-md border border-border bg-elevated px-3 py-2 text-body text-ink outline-none transition-colors focus:border-accent';
const labelClass = 'text-caption font-mono uppercase tracking-wider text-ink-muted';

type Props = {
  action: (state: SettingsActionState, formData: FormData) => Promise<SettingsActionState>;
  initial: SiteSettings;
};

export function SettingsForm({ action, initial }: Props) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<SettingsActionState, FormData>(action, null);

  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state, router]);

  return (
    <form action={formAction} className="max-w-2xl space-y-6">
      {state?.error && (
        <p role="alert" className="text-caption text-red-600 dark:text-red-400">
          {state.error}
        </p>
      )}
      {state?.ok && <p className="text-caption text-green-700 dark:text-green-400">Saved.</p>}

      <Section title="Identity">
        <Field label="Name" name="name" defaultValue={initial.name} />
        <Field label="Role" name="role" defaultValue={initial.role} />
        <Field label="Meta title" name="title" defaultValue={initial.title} />
        <Field label="Meta description" name="description" defaultValue={initial.description} textarea />
      </Section>

      <Section title="Contact & social">
        <Field label="Email" name="email" defaultValue={initial.email} />
        <Field label="Location" name="location" defaultValue={initial.location} />
        <Field label="GitHub URL" name="github" defaultValue={initial.socials.github} />
        <Field label="LinkedIn URL" name="linkedin" defaultValue={initial.socials.linkedin} />
        <Field label="X URL" name="x" defaultValue={initial.socials.x} />
      </Section>

      <Section title="Hero">
        <Field
          label="Headline (one line per row)"
          name="heroHeadline"
          defaultValue={initial.hero.headline.join('\n')}
          textarea
          rows={3}
        />
        <Field label="Intro" name="heroIntro" defaultValue={initial.hero.intro} textarea />
        <Field label="Availability" name="heroAvailability" defaultValue={initial.hero.availability} />
      </Section>

      <Section title="About">
        <Field label="Lead" name="aboutLead" defaultValue={initial.about.lead} textarea />
        <Field
          label="Body (blank line between paragraphs)"
          name="aboutBody"
          defaultValue={initial.about.body.join('\n\n')}
          textarea
          rows={6}
        />
        <Field label="Quote" name="aboutQuote" defaultValue={initial.about.quote} textarea />
      </Section>

      <Section title="SEO & footer">
        <Field label="OG image URL" name="ogImage" defaultValue={initial.ogImage} />
        <Field label="Footer tagline" name="footerTagline" defaultValue={initial.footer.tagline} />
      </Section>

      <Section title="Announcement banner">
        <label className="flex items-center gap-2.5 text-caption text-ink">
          <input
            type="checkbox"
            name="annEnabled"
            defaultChecked={initial.announcement.enabled}
            className="h-4 w-4 rounded border-border accent-[var(--color-accent)]"
          />
          Show the announcement banner
        </label>
        <Field label="Message" name="annMessage" defaultValue={initial.announcement.message} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Link label (optional)" name="annLinkLabel" defaultValue={initial.announcement.linkLabel} />
          <Field label="Link URL (optional)" name="annLinkHref" defaultValue={initial.announcement.linkHref} />
        </div>
        <div>
          <label htmlFor="annVariant" className={labelClass}>
            Style
          </label>
          <select
            id="annVariant"
            name="annVariant"
            defaultValue={initial.announcement.variant}
            className={`mt-1.5 ${inputClass}`}
          >
            <option value="accent">Accent</option>
            <option value="info">Info (blue)</option>
            <option value="success">Success (green)</option>
            <option value="warning">Warning (amber)</option>
          </select>
        </div>
        <label className="flex items-center gap-2.5 text-caption text-ink">
          <input
            type="checkbox"
            name="annDismissible"
            defaultChecked={initial.announcement.dismissible}
            className="h-4 w-4 rounded border-border accent-[var(--color-accent)]"
          />
          Let visitors dismiss it
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="annStartsAt" className={labelClass}>
              Show from (optional)
            </label>
            <input
              id="annStartsAt"
              name="annStartsAt"
              type="datetime-local"
              defaultValue={initial.announcement.startsAt}
              className={`mt-1.5 ${inputClass}`}
            />
          </div>
          <div>
            <label htmlFor="annEndsAt" className={labelClass}>
              Show until (optional)
            </label>
            <input
              id="annEndsAt"
              name="annEndsAt"
              type="datetime-local"
              defaultValue={initial.announcement.endsAt}
              className={`mt-1.5 ${inputClass}`}
            />
          </div>
        </div>
      </Section>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-caption font-mono uppercase tracking-wider text-accent-contrast transition-colors hover:bg-accent-hover disabled:opacity-60"
      >
        {pending && <FiLoader className="h-4 w-4 animate-spin" />}
        Save settings
      </button>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-4 rounded-lg border border-border bg-surface p-5">
      <legend className="px-1 text-caption font-mono uppercase tracking-wider text-ink-muted">
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

function Field({
  label,
  name,
  defaultValue,
  textarea,
  rows,
}: {
  label: string;
  name: string;
  defaultValue: string;
  textarea?: boolean;
  rows?: number;
}) {
  return (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label}
      </label>
      {textarea ? (
        <textarea
          id={name}
          name={name}
          defaultValue={defaultValue}
          rows={rows ?? 3}
          className={`mt-1.5 ${inputClass}`}
        />
      ) : (
        <input id={name} name={name} defaultValue={defaultValue} className={`mt-1.5 ${inputClass}`} />
      )}
    </div>
  );
}
