import Image from 'next/image';
import { cn } from '@/lib/utils';

type Logo = { file: string; width: number; height: number; className: string; themed?: boolean };

// Each company's own artwork, sized to carry the same weight; a client's is smaller, as it stands inside a line. `themed` marks have parts in
// `currentColor` (a black or white original), so they are referenced, not embedded, and take the ink's colour.
const logos = new Map<string, Logo>([
  ['publicis sapient', { file: 'publicis-sapient', width: 100, height: 54, className: 'w-[4.5rem]', themed: true }],
  ['decos software development', { file: 'decos', width: 483, height: 83, className: 'w-20', themed: true }],
  ['h&m', { file: 'hm', width: 240, height: 158, className: 'w-8' }],
  ['ask technology', { file: 'ask-technology', width: 120, height: 100, className: 'w-11' }],
]);

/** Decorative: it always stands with the company's name. A company without a logo shows nothing. */
export function CompanyLogo({ company, className }: { company: string; className?: string }) {
  const logo = logos.get(company.trim().toLowerCase());
  if (!logo) return null;
  const { file, width, height, themed } = logo;
  const src = `/images/companies/${file}.svg`;
  const classes = cn('h-auto shrink-0 text-ink', logo.className, className);
  if (!themed) return <Image src={src} alt="" width={width} height={height} unoptimized className={classes} />;
  return (
    <svg aria-hidden="true" focusable="false" viewBox={`0 0 ${width} ${height}`} className={classes}>
      <use href={`${src}#logo`} />
    </svg>
  );
}
