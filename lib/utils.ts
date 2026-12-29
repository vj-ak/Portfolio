import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// tailwind-merge reads unknown `text-*` classes as colours, so without this it drops the
// custom size tokens from tailwind.config.ts whenever a text colour follows them.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: ['headline', 'heading', 'subheading', 'body', 'label', 'h3', 'caption', 'eyebrow'],
        },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function technologyLabel(name: string): string {
  return name.trim().toLowerCase() === 'c#' ? 'C Sharp' : name;
}

/** The headline as one run of text. No line starts with a dash or ends on "a", "an" or "the". */
export function statementText(lines: string[]): string {
  return lines.join(' ').replace(/ ([—–])/g, '\u00a0$1').replace(/\b(an?|the) /gi, '$1\u00a0');
}

export function readingTime(html: string): number {
  const text = html.replace(/<[^>]+>/g, ' ');
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
