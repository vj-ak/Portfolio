import Link from 'next/link';
import type { ReactNode } from 'react';
import type { IconType } from 'react-icons';
import {
  FiAlertCircle,
  FiArchive,
  FiCheck,
  FiCheckCircle,
  FiClock,
  FiEdit3,
  FiEye,
  FiGlobe,
  FiInfo,
  FiX,
} from 'react-icons/fi';
import { cn } from '@/lib/utils';
import { buttonRed } from '@/components/ui/pill';
import type { PostStatus } from '@/lib/studio/enums';
import { STATUS_LABELS } from '@/lib/studio/workflow';

// The Studio's shared vocabulary (DESIGN.md › CMS controls): dense, 6px corners, Geist for
// controls, Geist Mono for labels and data, Fraunces only where the writing itself speaks.

type ButtonVariant = 'primary' | 'secondary' | 'quiet' | 'danger';
type ButtonSize = 'md' | 'sm' | 'icon' | 'icon-sm';

const BUTTON_BASE =
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-mono text-caption uppercase tracking-wider transition-colors disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-progress';

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: buttonRed,
  secondary: 'border border-border text-ink hover:border-ink-muted hover:bg-surface',
  quiet: 'text-ink-secondary hover:bg-surface hover:text-ink',
  danger: 'border border-accent/50 text-accent hover:border-accent hover:bg-accent/10',
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  md: 'h-9 px-3.5',
  sm: 'h-8 px-2.5',
  icon: 'h-9 w-9',
  'icon-sm': 'h-8 w-8',
};

export function buttonClass(variant: ButtonVariant = 'secondary', size: ButtonSize = 'md', extra?: string): string {
  return cn(BUTTON_BASE, BUTTON_VARIANTS[variant], BUTTON_SIZES[size], extra);
}

export const labelText = 'font-mono text-eyebrow uppercase tracking-wider text-ink-muted';

/** Navigation set as words, not buttons (DESIGN.md › Studio: Geist for navigation). */
export const navLinkClass =
  'inline-flex items-center gap-1.5 rounded-sm text-sm text-ink-secondary transition-colors hover:text-ink';

/** Boxed field. Focus thickens the edge to a 2px red line rather than drawing an offset ring. */
export const inputClass =
  'block w-full rounded-md border border-border bg-elevated px-3 py-2 text-sm text-ink placeholder:text-ink-muted transition-colors hover:border-ink-muted/70 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent aria-[invalid=true]:border-accent disabled:opacity-60';

export const selectClass = cn(inputClass, 'h-9 py-0 pr-8');

export function Field({
  id,
  label,
  hint,
  error,
  aside,
  children,
  className,
}: {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className={labelText}>
          {label}
        </label>
        {aside}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-accent">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-ink-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-b border-border pb-4">
      <div className="min-w-0 max-w-measure">
        <h1 className="text-balance font-display text-[1.75rem] leading-tight text-ink [overflow-wrap:anywhere]">{title}</h1>
        {description && <div className="mt-2 text-sm text-ink-secondary">{description}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

/** A titled region of a Studio page: a hairline-ruled heading row, then content. */
export function Section({
  title,
  action,
  children,
  className,
  id,
}: {
  title: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section aria-labelledby={id ? `${id}-title` : undefined} className={className}>
      <div className="flex items-center justify-between gap-4 border-b border-border pb-2">
        <h2 id={id ? `${id}-title` : undefined} className="text-sm font-semibold text-ink">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const STATUS_STYLE: Record<PostStatus, { icon: IconType; className: string }> = {
  draft: { icon: FiEdit3, className: 'border-border text-ink-secondary' },
  in_review: { icon: FiEye, className: 'border-ink-muted/60 text-ink' },
  changes_requested: { icon: FiAlertCircle, className: 'border-accent/60 text-accent' },
  ready: { icon: FiCheckCircle, className: 'border-ink/50 text-ink' },
  scheduled: { icon: FiClock, className: 'border-transparent bg-foil text-foil-contrast' },
  published: { icon: FiGlobe, className: 'border-transparent bg-ink text-bg' },
  archived: { icon: FiArchive, className: 'border-border text-ink-muted' },
};

export function StatusChip({ status, className }: { status: PostStatus; className?: string }) {
  const { icon: Icon, className: tone } = STATUS_STYLE[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-sm border px-1.5 py-0.5 font-mono text-eyebrow uppercase leading-none',
        tone,
        className,
      )}
    >
      <Icon aria-hidden className="h-3 w-3 shrink-0" />
      {STATUS_LABELS[status]}
    </span>
  );
}

/**
 * The Studio's proof marks: a red circle for each blocking problem, Gold Foil for advice.
 * Counts carry their meaning in text for screen readers, never in colour alone.
 */
export function ProofMarks({ errors, warnings, showClear = true }: { errors: number; warnings: number; showClear?: boolean }) {
  if (!errors && !warnings) {
    return showClear ? (
      <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
        <FiCheck aria-hidden className="h-3.5 w-3.5" />
        Clear
      </span>
    ) : null;
  }
  const label = [
    errors ? `${errors} blocking` : '',
    warnings ? `${warnings} ${warnings === 1 ? 'suggestion' : 'suggestions'}` : '',
  ]
    .filter(Boolean)
    .join(', ');
  return (
    <span className="inline-flex items-center gap-1" title={label}>
      <span className="sr-only">{label}</span>
      {errors > 0 && (
        <span aria-hidden className="proof-mark proof-mark--error">
          {errors}
        </span>
      )}
      {warnings > 0 && (
        <span aria-hidden className="proof-mark proof-mark--warning">
          {warnings}
        </span>
      )}
    </span>
  );
}

export function EmptyState({ title, children, action }: { title: ReactNode; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="py-10 text-center">
      <p className="font-display text-xl text-ink">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-md text-sm text-ink-secondary">{children}</div>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function Notice({
  tone = 'ok',
  children,
  dismissHref,
}: {
  tone?: 'ok' | 'error' | 'info';
  children: ReactNode;
  dismissHref?: string;
}) {
  const Icon = tone === 'error' ? FiAlertCircle : tone === 'info' ? FiInfo : FiCheckCircle;
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-md border px-3.5 py-2.5 text-sm',
        tone === 'error' ? 'border-accent/50 text-ink' : 'border-border bg-surface text-ink',
      )}
    >
      <Icon aria-hidden className={cn('mt-0.5 h-4 w-4 shrink-0', tone === 'error' ? 'text-accent' : 'text-ink-secondary')} />
      <div className="min-w-0 flex-1">{children}</div>
      {dismissHref && (
        <Link href={dismissHref} aria-label="Dismiss" className="tap-target relative -m-1 rounded p-1 text-ink-muted hover:text-ink">
          <FiX aria-hidden className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export const ledgerHead = 'border-b border-border py-2 text-left font-mono text-eyebrow uppercase tracking-wider text-ink-muted font-normal';
export const ledgerCell = 'border-b border-border py-3 align-middle';

const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const dateTimeFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export function formatDate(d: Date | string | null | undefined): string {
  if (!d) return '—';
  return dateFmt.format(typeof d === 'string' ? new Date(d) : d);
}

export function formatDateTime(d: Date | string | null | undefined): string {
  if (!d) return '—';
  return dateTimeFmt.format(typeof d === 'string' ? new Date(d) : d);
}

/** "3 min ago", "2 h ago", then a date. */
export function relativeTime(d: Date | string, now = Date.now()): string {
  const t = typeof d === 'string' ? new Date(d).getTime() : d.getTime();
  const s = Math.round((now - t) / 1000);
  if (s < 45) return 'just now';
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86_400) return `${Math.round(s / 3600)} h ago`;
  if (s < 7 * 86_400) return `${Math.round(s / 86_400)} d ago`;
  return formatDate(new Date(t));
}
