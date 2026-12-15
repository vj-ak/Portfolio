'use client';

import { useActionState, useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { FiCheckCircle } from 'react-icons/fi';
import type { SiteSettings } from '@/lib/settings-types';
import { Notice, buttonClass, inputClass, labelText, selectClass } from '@/components/studio/ui';

type SettingsActionState = { error?: string; ok?: boolean } | null;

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
    <form action={formAction} className="space-y-10">
      {state?.error && <Notice tone="error">{state.error}</Notice>}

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
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink">
          <input
            type="checkbox"
            name="annEnabled"
            defaultChecked={initial.announcement.enabled}
            className="h-4 w-4 shrink-0 cursor-pointer rounded-sm"
          />
          Show the announcement banner
        </label>
        <Field label="Message" name="annMessage" defaultValue={initial.announcement.message} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Link label (optional)" name="annLinkLabel" defaultValue={initial.announcement.linkLabel} />
          <Field label="Link URL (optional)" name="annLinkHref" defaultValue={initial.announcement.linkHref} />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="annVariant" className={labelText}>
            Style
          </label>
          <select id="annVariant" name="annVariant" defaultValue={initial.announcement.variant} className={selectClass}>
            <option value="accent">Accent</option>
            <option value="info">Info (blue)</option>
            <option value="success">Success (green)</option>
            <option value="warning">Warning (amber)</option>
          </select>
        </div>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink">
          <input
            type="checkbox"
            name="annDismissible"
            defaultChecked={initial.announcement.dismissible}
            className="h-4 w-4 shrink-0 cursor-pointer rounded-sm"
          />
          Let visitors dismiss it
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="annStartsAt" className={labelText}>
              Show from (optional)
            </label>
            <input
              id="annStartsAt"
              name="annStartsAt"
              type="datetime-local"
              defaultValue={initial.announcement.startsAt}
              className={inputClass}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="annEndsAt" className={labelText}>
              Show until (optional)
            </label>
            <input
              id="annEndsAt"
              name="annEndsAt"
              type="datetime-local"
              defaultValue={initial.announcement.endsAt}
              className={inputClass}
            />
          </div>
        </div>
      </Section>

      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
        <button
          type="submit"
          aria-disabled={pending || undefined}
          onClick={(event) => {
            if (pending) event.preventDefault();
          }}
          className={buttonClass('primary')}
        >
          {pending ? 'Saving…' : 'Save settings'}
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

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-4">
      <legend className="w-full border-b border-border pb-2 text-sm font-semibold text-ink">{title}</legend>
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
    <div className="space-y-1.5">
      <label htmlFor={name} className={labelText}>
        {label}
      </label>
      {textarea ? (
        <textarea id={name} name={name} defaultValue={defaultValue} rows={rows ?? 3} className={inputClass} />
      ) : (
        <input id={name} name={name} defaultValue={defaultValue} className={inputClass} />
      )}
    </div>
  );
}
