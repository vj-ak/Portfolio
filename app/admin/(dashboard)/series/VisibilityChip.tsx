import { FiEyeOff, FiGlobe } from 'react-icons/fi';
import { cn } from '@/lib/utils';

const CHIP =
  'inline-flex items-center gap-1 whitespace-nowrap rounded-sm border px-1.5 py-0.5 font-mono text-eyebrow uppercase leading-none';

/** A series' Published or Hidden flag, in the same chip vocabulary as an article's status. */
export function VisibilityChip({ isPublished }: { isPublished: boolean }) {
  return isPublished ? (
    <span className={cn(CHIP, 'border-transparent bg-ink text-bg')}>
      <FiGlobe aria-hidden className="h-3 w-3 shrink-0" />
      Published
    </span>
  ) : (
    <span className={cn(CHIP, 'border-border text-ink-muted')}>
      <FiEyeOff aria-hidden className="h-3 w-3 shrink-0" />
      Hidden
    </span>
  );
}
