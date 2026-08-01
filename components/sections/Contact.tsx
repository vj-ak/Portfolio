'use client';

import emailjs from '@emailjs/browser';
import { type FormEvent, useRef, useState } from 'react';
import { FiGithub, FiLinkedin } from 'react-icons/fi';
import { FaXTwitter } from 'react-icons/fa6';
import { useSiteSettings } from '@/components/site/SiteSettingsProvider';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/motion/Reveal';

const SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? 'service_6keuhdl';
const TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? 'template_ekk2dln';
const PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? 'XH7frKrLnptoWLr9L';

type Status = 'idle' | 'sending' | 'success' | 'error';

export function Contact() {
  const settings = useSiteSettings();
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>('idle');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!formRef.current) return;
    if (new FormData(formRef.current).get('company')) {
      setStatus('success');
      formRef.current.reset();
      return;
    }
    setStatus('sending');
    try {
      await emailjs.sendForm(SERVICE_ID, TEMPLATE_ID, formRef.current, PUBLIC_KEY);
      setStatus('success');
      formRef.current.reset();
    } catch {
      setStatus('error');
    }
  }

  return (
    <section id="contact" className="scroll-mt-24 py-24 lg:py-32">
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Reveal>
              <span className="flex items-center gap-3 font-mono text-eyebrow uppercase text-ink-muted">
                <span className="text-accent">06</span>
                <span aria-hidden className="h-px w-8 bg-border" />
                Contact
              </span>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="mt-8 max-w-[14ch] font-display text-h1 leading-[1.1] text-ink">
                Let&apos;s talk about what you&apos;re building.
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-measure text-lead text-ink-secondary">
                I&apos;m open to select opportunities and collaborations. If there&apos;s a problem
                worth solving, I&apos;d like to hear about it.
              </p>
            </Reveal>
            <Reveal delay={0.15}>
              <a
                href={`mailto:${settings.email}`}
                className="mt-8 inline-block font-display text-h3 text-ink underline-offset-4 hover:text-accent hover:underline"
              >
                {settings.email}
              </a>
              <div className="mt-8 flex items-center gap-5">
                <a
                  href={settings.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  className="text-ink-secondary transition-colors hover:text-accent"
                >
                  <FiGithub className="h-5 w-5" />
                </a>
                <a
                  href={settings.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="text-ink-secondary transition-colors hover:text-accent"
                >
                  <FiLinkedin className="h-5 w-5" />
                </a>
                <a
                  href={settings.socials.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X / Twitter"
                  className="text-ink-secondary transition-colors hover:text-accent"
                >
                  <FaXTwitter className="h-5 w-5" />
                </a>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal delay={0.1}>
              <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-6">
                {/* Honeypot: hidden from people; bots that fill it are dropped silently */}
                <input
                  type="text"
                  name="company"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="from_name"
                    className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted"
                  >
                    Name
                  </label>
                  <input
                    id="from_name"
                    name="from_name"
                    type="text"
                    required
                    autoComplete="name"
                    className="border-b border-border bg-transparent py-3 text-body text-ink outline-none transition-colors placeholder:text-ink-muted focus:border-accent"
                    placeholder="Your name"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="from_email"
                    className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted"
                  >
                    Email
                  </label>
                  <input
                    id="from_email"
                    name="from_email"
                    type="email"
                    required
                    autoComplete="email"
                    className="border-b border-border bg-transparent py-3 text-body text-ink outline-none transition-colors placeholder:text-ink-muted focus:border-accent"
                    placeholder="you@company.com"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="message"
                    className="font-mono text-eyebrow uppercase tracking-wider text-ink-muted"
                  >
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={4}
                    className="resize-none border-b border-border bg-transparent py-3 text-body text-ink outline-none transition-colors placeholder:text-ink-muted focus:border-accent"
                    placeholder="A few lines about your project or role."
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="rounded-full bg-accent px-7 py-3 font-mono text-caption uppercase tracking-wider text-accent-contrast transition-colors hover:bg-accent-hover disabled:opacity-60"
                  >
                    {status === 'sending' ? 'Sending…' : 'Send message'}
                  </button>
                  <p aria-live="polite" className="text-caption">
                    {status === 'success' && (
                      <span className="text-ink">Thanks — I&apos;ll reply soon.</span>
                    )}
                    {status === 'error' && (
                      <span className="text-accent">
                        Something went wrong. Email me directly instead.
                      </span>
                    )}
                  </p>
                </div>
              </form>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
