'use client';

import { type FormEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { FiDownload, FiGithub, FiLinkedin } from 'react-icons/fi';
import { FaXTwitter } from 'react-icons/fa6';
import { useSiteSettings } from '@/components/site/SiteSettingsProvider';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { Reveal } from '@/components/motion/Reveal';
import { ActionButton, type ActionState } from '@/components/ui/ActionButton';

const SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? 'service_6keuhdl';
const TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? 'template_ekk2dln';
const PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? 'XH7frKrLnptoWLr9L';

// Long enough for a slow mobile network, short enough that nobody waits on a dead request.
const SEND_TIMEOUT_MS = 20_000;
const LIMITS = { from_name: 100, from_email: 254, message: 5000 } as const;
const SHOW_COUNT_FROM = 4500;
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Field = keyof typeof LIMITS;
type Errors = Partial<Record<Field, string>>;
type Status = 'idle' | 'sending' | 'success' | 'offline' | 'timeout' | 'rate-limit' | 'failed';

const FAILURE: Partial<Record<Status, string>> = {
  offline: "You're offline, so this didn't send. Your message is still here — send it again once you're connected.",
  timeout: "The mail service didn't answer in time, so this may not have sent. Your message is still here — try again.",
  'rate-limit': 'Too many messages went out from here in a short time. Wait a minute, then try again.',
  failed: "The mail service couldn't send this. Your message is still here — try again.",
};

const SEND_LABELS = { idle: 'Send message', loading: 'Sending…', success: 'Sent', error: 'Try again' };
/** How long the button itself says so once a message is away; the line beside it stays. */
const SENT_MS = 4000;

function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('timeout')), ms);
  });
  return Promise.race([work, timeout]).finally(() => clearTimeout(timer));
}

function validate(data: FormData): Errors {
  const value = (key: Field) => String(data.get(key) ?? '').trim();
  const errors: Errors = {};
  if (!value('from_name')) errors.from_name = 'Add your name so I know who to reply to.';
  if (!value('from_email')) errors.from_email = 'Add an email address so I can reply.';
  else if (!EMAIL_SHAPE.test(value('from_email')))
    errors.from_email = 'That address looks incomplete. Check for the @ and the domain.';
  if (!value('message')) errors.message = 'Write a few lines about your project or role.';
  return errors;
}

function failureFor(error: unknown): Status {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return 'offline';
  if (error instanceof Error && error.message === 'timeout') return 'timeout';
  if ((error as { status?: number } | null)?.status === 429) return 'rate-limit';
  return 'failed';
}

// Focus adds a 1px red inset line above the red rule (a 2px underline that never reflows) in place of
// the global ring; `outline-none` leaves a transparent outline that forced-colours mode still draws.
const inputClass =
  'w-full rounded-none border-b border-ink-muted bg-transparent py-2 text-body text-ink caret-accent transition-[border-color,box-shadow] placeholder:text-ink-muted focus:border-accent focus:shadow-[inset_0_-1px_0_var(--color-accent)] focus-visible:outline-none aria-[invalid=true]:border-accent';

function FieldShell({
  id,
  label,
  error,
  children,
  after,
}: {
  id: Field;
  label: string;
  error?: string;
  children: ReactNode;
  after?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-mono text-label uppercase tracking-wider text-ink-muted">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-label text-accent">
          {error}
        </p>
      )}
      {after}
    </div>
  );
}

export function Contact() {
  const settings = useSiteSettings();
  const formRef = useRef<HTMLFormElement>(null);
  const inFlight = useRef(false);
  const [status, setStatus] = useState<Status>('idle');
  const [justSent, setJustSent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [messageLength, setMessageLength] = useState(0);
  // Echoed back on success, and carried into the mailto fallback on failure, so nothing is retyped.
  const [replyTo, setReplyTo] = useState('');
  const [draft, setDraft] = useState({ name: '', message: '' });
  // Until React runs, the browser's own validation and the mailto fallback handle the form.
  const [enhanced, setEnhanced] = useState(false);
  useEffect(() => setEnhanced(true), []);
  useEffect(() => {
    setJustSent(status === 'success');
    if (status !== 'success') return;
    const timer = window.setTimeout(() => setJustSent(false), SENT_MS);
    return () => window.clearTimeout(timer);
  }, [status]);

  const socials = [
    { href: settings.socials.github, label: 'GitHub', Icon: FiGithub },
    { href: settings.socials.linkedin, label: 'LinkedIn', Icon: FiLinkedin },
    { href: settings.socials.x, label: 'X / Twitter', Icon: FaXTwitter },
  ].filter((s) => s.href);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = formRef.current;
    // A ref, not state: ten submits in one tick must still send once.
    if (!form || inFlight.current) return;
    const data = new FormData(form);
    if (data.get('company')) {
      setStatus('success');
      form.reset();
      return;
    }
    const found = validate(data);
    setErrors(found);
    const firstInvalid = (Object.keys(LIMITS) as Field[]).find((key) => found[key]);
    if (firstInvalid) {
      (form.elements.namedItem(firstInvalid) as HTMLElement | null)?.focus();
      setStatus('idle');
      return;
    }
    inFlight.current = true;
    setStatus('sending');
    setDraft({
      name: String(data.get('from_name') ?? '').trim(),
      message: String(data.get('message') ?? '').trim(),
    });
    try {
      // The mail client loads on demand (warmed when the form is first focused): most visits never send.
      await withTimeout(
        import('@emailjs/browser').then(({ default: emailjs }) =>
          emailjs.sendForm(SERVICE_ID, TEMPLATE_ID, form, PUBLIC_KEY),
        ),
        SEND_TIMEOUT_MS,
      );
      setReplyTo(String(data.get('from_email') ?? '').trim());
      setStatus('success');
      form.reset();
      setMessageLength(0);
    } catch (error) {
      setStatus(failureFor(error));
    } finally {
      inFlight.current = false;
    }
  }

  function handleInput(e: FormEvent<HTMLFormElement>) {
    const target = e.target as HTMLInputElement | HTMLTextAreaElement;
    if (target.name === 'message') setMessageLength(target.value.length);
    if (errors[target.name as Field]) setErrors((prev) => ({ ...prev, [target.name]: undefined }));
  }

  const sending = status === 'sending';
  const failure = FAILURE[status];
  const buttonState: ActionState = sending ? 'loading' : failure ? 'error' : justSent ? 'success' : 'idle';
  // Mail clients truncate long mailto URLs, so the carried-over message is capped.
  const fallbackHref = settings.email
    ? `mailto:${settings.email}?subject=${encodeURIComponent(
        draft.name ? `Message from ${draft.name}` : 'Message from your portfolio',
      )}&body=${encodeURIComponent(draft.message.slice(0, 1800))}`
    : '';
  const describedBy = (id: Field, extra?: string) =>
    [errors[id] ? `${id}-error` : null, extra].filter(Boolean).join(' ') || undefined;

  return (
    <Section id="contact">
      <Container>
        <div className="site-grid gap-y-12">
          <div className="min-w-0 lg:col-span-6">
            <Reveal>
              <h2 className="max-w-[16ch] font-display text-heading text-ink">
                Let&apos;s talk about what you&apos;re building.
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-4 max-w-measure text-body text-ink-secondary">
                I&apos;m interested in AI forward deployment roles and teams bringing AI into
                existing workflows. Tell me what you want to improve and where it&apos;s getting stuck.
              </p>
            </Reveal>
            <Reveal delay={0.15}>
              {settings.email && (
                <a
                  href={`mailto:${settings.email}`}
                  className="tap-target relative mt-6 inline-block max-w-full font-display text-subheading text-ink underline-offset-4 [overflow-wrap:anywhere] pointer:text-accent pointer:underline"
                >
                  {settings.email}
                </a>
              )}
              {/* 44px targets, each icon at its start so the first sits on the text edge. */}
              {socials.length > 0 && (
                <div className="mt-6 flex items-center">
                  {socials.map(({ href, label, Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="inline-flex h-11 w-11 items-center justify-start text-ink-secondary transition-colors pointer:text-accent"
                    >
                      <Icon className="h-5 w-5" />
                    </a>
                  ))}
                </div>
              )}
              {settings.resume && (
                <div className="mt-6">
                  <a
                    href={settings.resume}
                    download
                    className="tap-target relative inline-flex items-center gap-2 font-mono text-label uppercase tracking-wider text-ink-secondary underline-offset-4 pointer:text-ink pointer:underline"
                  >
                    Résumé (PDF)
                    <FiDownload aria-hidden className="arrow arrow--down h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </Reveal>
          </div>

          <div className="min-w-0 lg:col-span-5 lg:col-start-8">
            <Reveal delay={0.1}>
              {/* Without scripts, Send hands the message to the visitor's mail app instead of
                  putting it in the URL. With scripts, onSubmit takes over and sends it here. */}
              <form
                ref={formRef}
                onSubmit={handleSubmit}
                onInput={handleInput}
                onFocus={() => void import('@emailjs/browser')}
                action={settings.email ? `mailto:${settings.email}` : undefined}
                method="post"
                encType="text/plain"
                noValidate={enhanced}
                className="flex flex-col gap-6"
              >
                {/* Honeypot: hidden from people; bots that fill it are dropped silently */}
                <input
                  type="text"
                  name="company"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />
                <FieldShell id="from_name" label="Name" error={errors.from_name}>
                  <input
                    id="from_name"
                    name="from_name"
                    type="text"
                    required
                    maxLength={LIMITS.from_name}
                    autoComplete="name"
                    dir="auto"
                    aria-invalid={errors.from_name ? true : undefined}
                    aria-describedby={describedBy('from_name')}
                    className={inputClass}
                    placeholder="Your name"
                  />
                </FieldShell>
                <FieldShell id="from_email" label="Email" error={errors.from_email}>
                  <input
                    id="from_email"
                    name="from_email"
                    type="email"
                    required
                    maxLength={LIMITS.from_email}
                    autoComplete="email"
                    inputMode="email"
                    aria-invalid={errors.from_email ? true : undefined}
                    aria-describedby={describedBy('from_email')}
                    className={inputClass}
                    placeholder="you@company.com"
                  />
                </FieldShell>
                <FieldShell
                  id="message"
                  label="Message"
                  error={errors.message}
                  after={
                    messageLength >= SHOW_COUNT_FROM && (
                      <p id="message-count" className="text-label tabular-nums text-ink-muted">
                        {messageLength.toLocaleString('en-US')} of{' '}
                        {LIMITS.message.toLocaleString('en-US')} characters
                      </p>
                    )
                  }
                >
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={5}
                    maxLength={LIMITS.message}
                    dir="auto"
                    aria-invalid={errors.message ? true : undefined}
                    aria-describedby={describedBy(
                      'message',
                      messageLength >= SHOW_COUNT_FROM ? 'message-count' : undefined,
                    )}
                    className={`${inputClass} min-h-32 resize-y`}
                    placeholder="A few lines about your project or role."
                  />
                </FieldShell>

                <noscript>
                  <p className="text-label text-ink-secondary">
                    Scripts are off, so Send opens your email app with this message filled in.
                  </p>
                </noscript>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2">
                  <ActionButton type="submit" state={buttonState} labels={SEND_LABELS} />
                  <p role="status" className="min-w-0 flex-1 basis-56 text-label">
                    {sending && <span className="text-ink-secondary">Sending your message…</span>}
                    {status === 'success' && (
                      <span className="text-ink">
                        Thanks — your message is on its way.
                        {replyTo && (
                          <>
                            {' '}I&apos;ll reply to{' '}
                            <span className="[overflow-wrap:anywhere]">{replyTo}</span>.
                          </>
                        )}
                      </span>
                    )}
                    {failure && (
                      <span className="text-accent">
                        {failure}
                        {fallbackHref && (
                          <>
                            {' '}Or{' '}
                            <a
                              href={fallbackHref}
                              className="underline underline-offset-2 [overflow-wrap:anywhere] pointer:text-accent-hover"
                            >
                              email it to {settings.email}
                            </a>{' '}
                            instead.
                          </>
                        )}
                      </span>
                    )}
                  </p>
                </div>
              </form>
            </Reveal>
          </div>
        </div>
      </Container>
    </Section>
  );
}
