'use client';

import type { ReactNode } from 'react';
import { FiArrowLeft, FiArrowRight, FiPlus } from 'react-icons/fi';
import { cn } from '@/lib/utils';
import { Bone, Lines, Skeleton, TextBone } from './Skeleton';

// Studio pages set in blind, from the kit's own measures (components/studio/ui.tsx). Chrome shows
// as itself: page names, the way back, section and column headings, tab and field labels. Content
// and controls wait as bars and boxes; rules, field frames and the dashed upload well stand as
// they are.

const eyebrow = 'font-mono text-eyebrow uppercase tracking-wider text-ink-muted';

function Header({
  name,
  title = '9rem',
  description = 'min(24rem, 85%)',
  actions,
}: {
  /** A fixed page name, shown as itself; otherwise `title` is the width of a bar. */
  name?: string;
  title?: string;
  description?: string | null;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0 flex-1">
        <div className="font-display text-[1.75rem] leading-tight text-ink">{name ?? <Bone w={title} />}</div>
        {description && <Bone w={description} className="mt-1.5 text-sm" />}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/** The way back, as `navLinkClass` draws it. */
function Back({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-ink-secondary">
      <FiArrowLeft aria-hidden className="h-4 w-4" />
      {label}
    </span>
  );
}

const box = (className: string) => <span className={cn('bone-box block shrink-0 rounded-md', className)} />;

function Section({ title, link, children }: { title: string; link?: string; children: ReactNode }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-4 border-b border-border pb-2">
        <span className="text-sm font-semibold text-ink">{title}</span>
        {link && (
          <span className="inline-flex items-center gap-1 text-xs text-ink-secondary">
            {link} <FiArrowRight aria-hidden className="h-3.5 w-3.5" />
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

function Field({ label, tall = false, bare = false, className }: { label?: string; tall?: boolean; bare?: boolean; className?: string }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      {bare ? null : label ? <div className={eyebrow}>{label}</div> : <Bone w="4.5rem" className="font-mono text-eyebrow" />}
      <span className={cn('block rounded-md border border-border bg-elevated', tall ? 'h-24' : 'h-9')} />
    </div>
  );
}

/** A filter field whose label is a bare inline label in a block, so its row takes the body's line. */
function FilterField({ label, className }: { label: string; className?: string }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <div>
        <span className={eyebrow}>{label}</span>
      </div>
      <span className="block h-9 rounded-md border border-border bg-elevated" />
    </div>
  );
}

const TITLES = ['14rem', '19rem', '11rem', '16rem', '22rem', '13rem', '17rem', '10rem'];

/** Ledger rows: a title, and something short at the right (a time, a date). */
function Rows({ count, aside = '3.5rem', className }: { count: number; aside?: string | null; className?: string }) {
  return (
    <div className={className}>
      {TITLES.slice(0, count).map((w) => (
        <div key={w} className="flex items-center justify-between gap-4 border-b border-border py-2.5 text-sm">
          <Bone w={w} className="min-w-0" />
          {aside && <Bone w={aside} className="shrink-0 font-mono text-xs" />}
        </div>
      ))}
    </div>
  );
}

/** A table's heading row in `ledgerHead` type; null cells hold a column's place without a name. */
function Head({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('flex items-center gap-4 border-b border-border py-2', eyebrow, className)}>{children}</div>;
}

function Desk() {
  return (
    <div className="space-y-10">
      <Header name="Desk" description="13rem" />
      <div className="border-y border-border">
        <div className="flex flex-wrap items-baseline gap-x-8 gap-y-1 py-2.5">
          {['Drafts', 'In review', 'Ready', 'Scheduled', 'Published'].map((label) => (
            <div key={label} className="inline-flex items-baseline gap-2 py-1.5">
              {label === 'Scheduled' && (
                <span aria-hidden className="h-2 w-2 self-center rounded-full border border-[var(--color-night)] bg-foil" />
              )}
              <span className={eyebrow}>{label}</span>
              <Bone w="1rem" className="font-mono text-base" />
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Section title="Proofs to clear" link="All articles">
            {TITLES.slice(0, 6).map((w) => (
              <div key={w} className="flex items-start gap-4 border-b border-border py-3">
                <div className="w-14 shrink-0 pt-0.5">
                  <span className="bone-box block h-5 w-5 rounded-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <Bone w={w} className="text-sm" />
                  <Bone w="70%" className="mt-0.5 text-xs" />
                </div>
                <span className="bone-box mt-0.5 hidden h-5 w-24 shrink-0 rounded-sm sm:block" />
              </div>
            ))}
          </Section>
        </div>
        <div className="space-y-10 lg:col-span-5">
          <Section title="On the press" link="Calendar">
            <Rows count={2} aside="4.5rem" />
          </Section>
          <Section title="Recently published">
            <Rows count={5} aside="4.5rem" />
          </Section>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Section title="Recently updated">
            <Rows count={5} />
          </Section>
        </div>
        <div className="lg:col-span-5">
          <Section title="Activity" link="All activity">
            <Rows count={5} />
          </Section>
        </div>
      </div>
    </div>
  );
}

function Articles() {
  return (
    <div className="space-y-6">
      <Header name="Articles" description="5rem" />
      <div className="-mx-1 flex gap-1 overflow-hidden border-b border-border pb-px">
        {['All', 'Drafts', 'In review', 'Ready', 'Scheduled', 'Published', 'Archived'].map((label) => (
          <span key={label} className="-mb-px flex shrink-0 items-center gap-2 border-b-2 border-transparent px-3 py-2 text-sm text-ink-secondary">
            {label}
            <Bone w="1ch" className="font-mono text-xs" />
          </span>
        ))}
      </div>
      {/* Below 1024px the filters fold behind a toggle that fills the first column; Apply follows. */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))_auto] lg:items-end">
        <FilterField label="Search" className="col-span-2 lg:col-span-1" />
        {box('h-9 lg:hidden')}
        {['Category', 'Type', 'Updated', 'Sort'].map((label) => (
          <FilterField key={label} label={label} className="hidden lg:block" />
        ))}
        <div className="flex gap-2">{box('h-9 w-[4.5625rem]')}</div>
      </div>
      {/* Columns at the widths the list's own content gives them: a Published chip, two proof
          marks, a date and six row actions, each with the table's 16px gutter. */}
      <div>
        <Head className="h-[2.375rem] gap-0">
          <span className="w-[1.5625rem] shrink-0">
            <span className="bone-box block h-4 w-4 rounded-sm" />
          </span>
          <span className="min-w-0 flex-1 pr-4">Title</span>
          <span className="hidden w-[7.3125rem] shrink-0 pr-4 md:block">Status</span>
          <span className="hidden w-16 shrink-0 pr-4 md:block">Proofs</span>
          <span className="hidden w-[4.9375rem] shrink-0 pr-4 lg:block">Category</span>
          <span className="hidden w-14 shrink-0 pr-4 text-right xl:block">Words</span>
          <span className="hidden w-[6.125rem] shrink-0 pr-4 md:block">Updated</span>
          <span className="w-[4.25rem] shrink-0 sm:w-[12.75rem]" />
        </Head>
        {TITLES.map((w) => (
          <div key={w} className="flex items-center border-b border-border py-3 text-sm">
            <span className="w-[1.5625rem] shrink-0">
              <span className="bone-box block h-4 w-4 rounded-sm" />
            </span>
            <div className="min-w-0 flex-1 pr-4">
              <Bone w={w} />
              <Bone w="9rem" className="mt-0.5 font-mono text-xs" />
              {/* Below 768px the status, marks and time move under the title. */}
              <div className="mt-1.5 flex items-center gap-2 md:hidden">
                <span className="bone-box h-5 w-16 rounded-sm" />
                <span className="bone-box h-5 w-5 rounded-full" />
                <Bone w="3rem" className="text-xs" />
              </div>
            </div>
            <span className="hidden w-[7.3125rem] shrink-0 pr-4 md:block">
              <span className="bone-box block h-5 w-[4.3125rem] rounded-sm" />
            </span>
            <span className="hidden w-16 shrink-0 pr-4 md:block">
              <span className="bone-box block h-5 w-5 rounded-full" />
            </span>
            <Bone w="4rem" className="hidden w-[4.9375rem] shrink-0 pr-4 lg:block" />
            <Bone w="2rem" className="hidden w-14 shrink-0 pr-4 text-right font-mono text-xs xl:block" />
            <Bone w="4.5rem" className="hidden w-[6.125rem] shrink-0 pr-4 font-mono text-xs md:block" />
            {/* Edit and Preview always; Duplicate, two workflow actions and Delete from 640px. */}
            <div className="flex w-[4.25rem] shrink-0 justify-end gap-0.5 sm:w-[12.75rem]">
              {box('h-8 w-8')}
              {box('h-8 w-8')}
              {box('hidden h-8 w-8 sm:block')}
              {box('hidden h-8 w-8 sm:block')}
              {box('hidden h-8 w-8 sm:block')}
              {box('hidden h-8 w-8 sm:block')}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NewArticle() {
  return (
    <div className="space-y-8">
      <div>
        <Back label="Articles" />
      </div>
      <Header name="New article" description="min(36rem, 90%)" />
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <div className="space-y-1.5">
            <div className={eyebrow}>Working title</div>
            <span className="block h-11 rounded-md border border-border bg-elevated" />
          </div>
          <div>
            <div className={eyebrow}>Content type</div>
            <div className="mt-2 border-t border-border">
              {['8rem', '9.5rem', '7rem', '10rem', '8.5rem', '6.5rem'].map((w) => (
                <div key={w} className="flex items-start gap-3 border-b border-border px-1 py-3">
                  <span className="bone-box mt-1 h-4 w-4 shrink-0 rounded-full" />
                  <div className="min-w-0 flex-1 text-sm">
                    <Bone w={w} />
                    <Bone w="75%" />
                    <Bone w="55%" className="mt-1 font-mono text-xs" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="space-y-6 lg:col-span-4">
          <div className="space-y-2">
            <div className={eyebrow}>Start with</div>
            {['6.5rem', '6rem'].map((w) => (
              <div key={w} className="flex items-start gap-3 text-sm">
                <span className="bone-box mt-0.5 h-4 w-4 shrink-0 rounded-full" />
                <div className="min-w-0 flex-1">
                  <Bone w={w} />
                  <Bone w="85%" />
                </div>
              </div>
            ))}
          </div>
          {box('h-9 w-full')}
          <Lines widths={['100%', '70%']} className="text-xs" />
        </div>
      </div>
    </div>
  );
}

function Calendar() {
  return (
    <div className="space-y-8">
      <Header name="Calendar" description="min(26rem, 90%)" />
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-border pb-3">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <Bone w="9rem" className="text-lg" />
            <Bone w="8rem" className="font-mono text-xs" />
          </div>
          <div className="flex items-center gap-1">
            {box('h-9 w-9')}
            {box('h-8 w-16')}
            {box('h-9 w-9')}
          </div>
        </div>
        <div className="hidden md:block">
          <div className={cn('grid grid-cols-7 border-b border-border', eyebrow)}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
              <span key={day} className="px-2 py-2">
                {day}
              </span>
            ))}
          </div>
          {[0, 1, 2, 3, 4].map((week) => (
            <div key={week} className="grid grid-cols-7">
              {[0, 1, 2, 3, 4, 5, 6].map((day) => (
                <div key={day} className="h-24 border-b border-border px-2 py-2">
                  <Bone w="1rem" className="font-mono text-xs" />
                </div>
              ))}
            </div>
          ))}
        </div>
        <Rows count={5} aside={null} className="md:hidden" />
      </div>
    </div>
  );
}

function Activity() {
  return (
    <div className="space-y-8">
      <Header name="Activity" description="min(28rem, 90%)" />
      <ul className="flex flex-wrap gap-1">
        {['All', 'Articles', 'Series', 'Categories', 'Tags', 'Media', 'Settings', 'Sessions'].map((label, i) => (
          <li
            key={label}
            className={cn(
              'inline-flex h-8 items-center rounded-md border px-3 text-sm',
              i === 0 ? 'border-border bg-elevated font-medium text-ink' : 'border-transparent text-ink-secondary',
            )}
          >
            {label}
          </li>
        ))}
      </ul>
      <div>
        {TITLES.map((w) => (
          <div key={w} className="flex items-center gap-4 border-b border-border py-3 text-sm">
            <Bone w="5rem" className="shrink-0 font-mono text-xs" />
            <Bone w={w} className="min-w-0 flex-1" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** A ledger beside a side form: series, a series' parts, categories. */
function Split({
  header,
  head,
  side,
  aside = '21rem',
  rows = 5,
}: {
  header: ReactNode;
  head?: ReactNode;
  side?: string;
  aside?: '19rem' | '21rem';
  rows?: number;
}) {
  return (
    <div className="space-y-8">
      {header}
      <div
        className={cn(
          'grid items-start gap-x-10 gap-y-12',
          aside === '19rem' ? 'lg:grid-cols-[minmax(0,1fr)_19rem]' : 'xl:grid-cols-[minmax(0,1fr)_21rem]',
        )}
      >
        <div className="min-w-0">
          {head ?? (
            <Head>
              <Bone w="3rem" />
            </Head>
          )}
          {TITLES.slice(0, rows).map((w) => (
            <div key={w} className="flex items-center justify-between gap-4 border-b border-border py-3 text-sm">
              <div className="min-w-0 flex-1">
                <Bone w={w} />
                <Bone w="8rem" className="mt-0.5 font-mono text-xs" />
              </div>
              {box('h-8 w-8')}
            </div>
          ))}
        </div>
        <div>
          <div className="flex items-center justify-between gap-4 border-b border-border pb-2">
            {side ? <span className="text-sm font-semibold text-ink">{side}</span> : <Bone w="6rem" className="text-sm" />}
          </div>
          <div className="space-y-4 pt-4">
            <Field />
            <Field />
            <Field tall />
            {box('h-9 w-28')}
          </div>
        </div>
      </div>
    </div>
  );
}

function Tags() {
  return (
    <div className="space-y-8">
      <Header name="Tags" description="min(32rem, 90%)" />
      <div className="border-t border-border">
        {['9rem', '7rem', '11rem', '8rem', '10rem', '6rem'].map((w) => (
          <div key={w} className="flex items-center gap-4 border-b border-border py-2.5">
            <span className="relative block h-9 w-64 max-w-[60%] shrink-0 rounded-md border border-border bg-elevated text-sm">
              <Bone w={w} className="absolute inset-x-3 top-1/2 -translate-y-1/2" />
            </span>
            <Bone w="4rem" className="font-mono text-xs" />
            {box('ml-auto h-8 w-8')}
          </div>
        ))}
      </div>
    </div>
  );
}

function Media() {
  return (
    <div className="space-y-8">
      <Header name="Media" description="min(18rem, 80%)" />
      <div className="flex flex-col gap-4 rounded-md border border-dashed border-border px-5 py-5 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1 text-sm">
          <Bone w="min(20rem, 90%)" />
          <Bone w="min(14rem, 70%)" className="text-xs" />
        </div>
        {box('h-9 w-36')}
      </div>
      <div>
        <Head>
          <Bone w="3rem" />
        </Head>
        {TITLES.slice(0, 6).map((w) => (
          <div key={w} className="flex items-center gap-4 border-b border-border py-3 text-sm">
            <span className="bone-box h-10 w-14 shrink-0 rounded-sm" />
            <div className="min-w-0 flex-1">
              <Bone w={w} />
              <Bone w="7rem" className="mt-0.5 font-mono text-xs" />
            </div>
            <Bone w="4rem" className="hidden shrink-0 font-mono text-xs sm:block" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ProjectList() {
  return (
    <div className="max-w-3xl space-y-8">
      <Header name="Projects" description="min(18rem, 80%)" actions={box('h-9 w-36')} />
      <div className="border-t border-border">
        {TITLES.slice(0, 6).map((w) => (
          <div key={w} className="flex items-center justify-between gap-4 border-b border-border py-3">
            <div className="min-w-0 flex-1">
              <Bone w={w} className="text-sm" />
              <Bone w="11rem" className="mt-0.5 font-mono text-xs" />
            </div>
            <div className="flex items-center gap-1">
              {box('h-8 w-8')}
              {box('h-8 w-8')}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProjectForm({ editing }: { editing: boolean }) {
  return (
    <div className="max-w-3xl space-y-8">
      <Header
        name={editing ? 'Edit project' : 'New project'}
        description={editing ? '12rem' : 'min(20rem, 80%)'}
        actions={
          <>
            <Back label="All projects" />
            {editing && box('h-8 w-24')}
          </>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field />
        <Field />
        <Field tall className="sm:col-span-2" />
      </div>
      <div className="max-w-md space-y-1.5">
        <Bone w="3.5rem" className="font-mono text-eyebrow" />
        <div className="relative aspect-[16/9] overflow-hidden rounded-md border border-border bg-surface">
          <span className="bone-well absolute inset-0" />
        </div>
      </div>
      {box('h-9 w-36')}
    </div>
  );
}

const LEDGERS: Record<string, [string, string]> = {
  '/admin/experience': ['Experience', 'Add a role'],
  '/admin/capabilities': ['Capabilities', 'Add a group'],
  '/admin/skills': ['Skills', 'Add a skill'],
  '/admin/credentials': ['Credentials', 'Add a credential'],
};

/** Experience, capabilities, skills, credentials: an Add disclosure, then rows that edit in place. */
function EditableLedger({ name, add }: { name: string; add: string }) {
  return (
    <div className="max-w-3xl space-y-8">
      <Header name={name} description="min(22rem, 85%)" />
      <div className="flex items-center gap-2 border-y border-border py-4 text-sm font-medium text-ink">
        <FiPlus aria-hidden className="h-4 w-4 shrink-0" />
        {add}
      </div>
      <div className="border-t border-border">
        {TITLES.slice(0, 3).map((w) => (
          <div key={w} className="space-y-4 border-b border-border py-6">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <Bone w={w} className="text-sm" />
                <Bone w="8rem" className="mt-0.5 font-mono text-xs" />
              </div>
              <div className="flex items-center gap-1">
                {box('h-8 w-8')}
                {box('h-8 w-8')}
                {box('h-8 w-8')}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field bare />
              <Field bare />
              <Field bare />
              <Field bare />
            </div>
            {box('h-9 w-32')}
          </div>
        ))}
      </div>
    </div>
  );
}

function Settings({ blog }: { blog: boolean }) {
  return (
    <div className="space-y-8">
      <Header name="Settings" description="min(26rem, 90%)" />
      <div className="-mx-1 flex gap-1 border-b border-border pb-px">
        {['Site', 'Blog'].map((label) => (
          <span
            key={label}
            className={cn(
              '-mb-px flex items-center border-b-2 px-3 py-2 text-sm',
              (label === 'Blog') === blog ? 'border-accent text-ink' : 'border-transparent text-ink-secondary',
            )}
          >
            {label}
          </span>
        ))}
      </div>
      {/* The settings forms are one column of titled sections. */}
      <div className="max-w-2xl space-y-14">
        {['6rem', '8rem'].map((title, i) => (
          <div key={title}>
            <div className="border-b border-border pb-2">
              <Bone w={title} className="text-sm" />
            </div>
            <div className="space-y-5 pt-5">
              {i === 0 && <Bone w="min(30rem, 90%)" className="text-sm" />}
              <Field />
              <Field />
              {i === 1 && <Field tall />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** The formatting toolbar's groups (history, headings, text, blocks, insert) at their real widths. */
export function ToolbarBones({ className }: { className?: string }) {
  return (
    <div className={cn('-mx-2 flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border bg-bg px-2 py-1.5', className)}>
      {[2, 3, 7, 5, 2].map((controls, i) => (
        <span key={i} className="bone-box h-8 rounded-md" style={{ width: `${controls * 2 + (controls - 1) * 0.125}rem` }} />
      ))}
    </div>
  );
}

/** The manuscript body in the published article's own type, as tall as the editor's empty page. */
export function ManuscriptBones() {
  return (
    <div className="pt-6">
      <div className="prose-editorial min-h-[40vh] max-w-none pb-16">
        <p>
          <Bone />
          <Bone w="97%" />
          <Bone w="99%" />
          <Bone w="58%" />
        </p>
        <h2>
          <Bone w="46%" />
        </h2>
        <p>
          <Bone w="98%" />
          <Bone />
          <Bone w="71%" />
        </p>
      </div>
    </div>
  );
}

/** The editor's title type, as the title field sets it. */
const editorTitle = 'mt-6 font-display text-[2.25rem] leading-[1.08] sm:text-[2.75rem]';

/** The editor, full-bleed: its bar, the manuscript column and, from 1280px, the margin. */
function Editor({ title }: { title: string | null }) {
  return (
    <div className="min-h-screen">
      {/* The bar's controls at their measured widths, for a draft: Draft chip, Margin (with one
          proof mark; its label hides below 640px), Preview, Save, Publish and More. */}
      <div className="flex h-14 items-center gap-2 border-b border-border bg-bg px-3 sm:px-4">
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center text-ink-secondary">
          <FiArrowLeft aria-hidden className="h-4 w-4" />
        </span>
        <span className="bone-box hidden h-[1.125rem] w-[4.3125rem] shrink-0 rounded-sm sm:block" />
        <Bone w="8rem" className="min-w-0 font-mono text-eyebrow" />
        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          {box('h-9 w-[4.125rem] sm:w-[7.8125rem] xl:hidden')}
          {box('hidden h-9 w-[6.9375rem] sm:block')}
          {box('hidden h-9 w-16 sm:block')}
          {box('h-9 w-[5.4375rem]')}
          {box('h-9 w-9')}
        </div>
      </div>
      <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0 pb-24 pl-9 pr-5 sm:px-10">
          <div className="mx-auto w-full max-w-[44rem] pt-8">
            {title === null ? (
              <Lines widths={['86%', '44%']} className={editorTitle} />
            ) : (
              // Wrapped as the title's textarea wraps it, so the toolbar below stands where it will.
              <div className={cn(editorTitle, 'whitespace-pre-wrap break-words')}>
                <TextBone>{title || 'Title'}</TextBone>
              </div>
            )}
            <Bone w="52%" className="mt-3 font-display text-[1.375rem] leading-snug" />
            <Bone w="11rem" className="mt-4 font-mono text-eyebrow" />
            <ToolbarBones className="mt-6" />
            <ManuscriptBones />
          </div>
        </div>
        <div className="hidden border-l border-border xl:block">
          <div className="space-y-4 border-b border-border px-5 py-5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-ink">Publishing</span>
              <span className="bone-box h-5 w-20 rounded-sm" />
            </div>
            <Field label="Permalink" />
            <Bone w="12rem" className="text-xs" />
            <div className="flex gap-2">
              {box('h-8 w-28')}
              {box('h-8 w-20')}
            </div>
          </div>
          <div className="flex border-b border-border px-3">
            {['Proofs', 'Details', 'SEO', 'References', 'History'].map((label, i) => (
              <span
                key={label}
                className={cn(
                  '-mb-px flex h-11 items-center border-b-2 px-2 text-sm',
                  i === 0 ? 'border-accent text-ink' : 'border-transparent text-ink-secondary',
                )}
              >
                {label}
              </span>
            ))}
          </div>
          <Rows count={4} aside={null} className="px-5 pt-2" />
        </div>
      </div>
    </div>
  );
}

/** The Studio's top bar while it is not on screen (coming from the full-bleed editor). */
function ShellBar() {
  return (
    <div className="flex h-14 items-center gap-3 border-b border-border px-4 sm:px-6 lg:px-8">
      {box('h-9 w-9 lg:hidden')}
      {box('ml-auto hidden h-9 w-56 sm:block lg:w-72')}
      {box('ml-auto h-9 w-32 sm:ml-0')}
    </div>
  );
}

export const isEditorPath = (path: string) => /^\/admin\/articles\/\d+$/.test(path);

function StudioPage({ path }: { path: string }) {
  if (path === '/admin') return <Desk />;
  if (path === '/admin/articles') return <Articles />;
  if (path === '/admin/articles/new') return <NewArticle />;
  if (path === '/admin/calendar') return <Calendar />;
  if (path === '/admin/activity') return <Activity />;
  if (path === '/admin/series') {
    return (
      <Split
        header={<Header name="Series" actions={box('h-9 w-32 xl:hidden')} />}
        head={
          <Head>
            <span className="flex-1">Series</span>
            <span className="hidden w-20 text-right sm:block">Published</span>
            <span className="hidden w-20 sm:block">Visibility</span>
            <span className="hidden w-20 text-right md:block">Updated</span>
          </Head>
        }
        side="New series"
      />
    );
  }
  if (path.startsWith('/admin/series/')) {
    return <Split header={<Header title="12rem" actions={<Back label="All series" />} />} />;
  }
  if (path === '/admin/categories') return <Split header={<Header name="Categories" />} side="New category" aside="19rem" rows={6} />;
  if (path === '/admin/tags') return <Tags />;
  if (path === '/admin/media') return <Media />;
  if (path === '/admin/projects') return <ProjectList />;
  if (path === '/admin/projects/new') return <ProjectForm editing={false} />;
  if (path.startsWith('/admin/projects/')) return <ProjectForm editing />;
  if (path.startsWith('/admin/settings')) return <Settings blog={path === '/admin/settings/blog'} />;
  const ledger = LEDGERS[path];
  if (ledger) return <EditableLedger name={ledger[0]} add={ledger[1]} />;
  return <Header description={null} />;
}

const PAGE_NAMES: [RegExp, string][] = [
  [/^\/admin$/, 'the Desk'],
  [/^\/admin\/articles$/, 'articles'],
  [/^\/admin\/articles\/new$/, 'a new article'],
  [/^\/admin\/calendar$/, 'the calendar'],
  [/^\/admin\/activity$/, 'activity'],
  [/^\/admin\/series(\/|$)/, 'series'],
  [/^\/admin\/categories$/, 'categories'],
  [/^\/admin\/tags$/, 'tags'],
  [/^\/admin\/media$/, 'media'],
  [/^\/admin\/projects(\/|$)/, 'projects'],
  [/^\/admin\/settings(\/|$)/, 'settings'],
  [/^\/admin\/(experience|capabilities|skills|credentials)$/, 'the list'],
];

const pageName = (path: string) => PAGE_NAMES.find(([pattern]) => pattern.test(path))?.[1] ?? 'the page';

/**
 * The skeleton for the Studio page at `path`, laid out as the shell lays that page out: the editor
 * brings its own bar; every other page sits in the shell's column under the shell's bar, which is
 * drawn here only when the page being left had none to keep (the editor). The editor sets its
 * title when the link that led there named it.
 */
export function StudioSkeletonFor({ path, title, withShellBar }: { path: string; title: string | null; withShellBar: boolean }) {
  if (isEditorPath(path)) {
    return (
      <Skeleton label="Opening the article…">
        <Editor title={title} />
      </Skeleton>
    );
  }
  return (
    <Skeleton label={`Loading ${pageName(path)}…`}>
      {withShellBar && <ShellBar />}
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <StudioPage path={path} />
      </div>
    </Skeleton>
  );
}
