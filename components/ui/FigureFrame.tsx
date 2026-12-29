import Image from 'next/image';
import { cn } from '@/lib/utils';
import { RevealImage } from './RevealImage';

export function FigureFrame({
  src,
  alt,
  caption,
  figure,
  priority = false,
  aspect = 'aspect-[4/3]',
  className,
  sizes = '(max-width: 768px) calc(100vw - 3rem), 800px',
}: {
  src: string;
  alt: string;
  caption?: string;
  figure?: string;
  priority?: boolean;
  aspect?: string;
  className?: string;
  sizes?: string;
}) {
  return (
    <figure className={cn('flex flex-col gap-2', className)}>
      <div
        className={cn(
          'image-well relative overflow-hidden rounded-lg border border-border bg-surface',
          aspect,
        )}
      >
        {/* An empty path from the CMS leaves the frame as an empty well instead of failing the page.
            Illustrations step down a little at night so a light figure doesn't glare.
            First-screen figures load eagerly at high fetch priority rather than with next/image's
            `priority`: React already preloads eager images through a Link header, and `priority`
            inserts a second, never-used preload on hydration that the browser warns about.
            Figures further down breathe in their frame until they arrive, then fade in. */}
        {src &&
          (priority ? (
            <Image
              src={src}
              alt={alt}
              fill
              sizes={sizes}
              loading="eager"
              fetchPriority="high"
              className="object-cover dark:brightness-90"
            />
          ) : (
            <RevealImage src={src} alt={alt} fill sizes={sizes} className="object-cover dark:brightness-90" />
          ))}
      </div>
      {(caption || figure) && (
        <figcaption className="flex items-baseline gap-4 text-label text-ink-muted">
          {figure && <span className="shrink-0 whitespace-nowrap font-mono text-accent">{figure}</span>}
          {caption && <span className="max-w-measure">{caption}</span>}
        </figcaption>
      )}
    </figure>
  );
}
