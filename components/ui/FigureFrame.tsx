import Image from 'next/image';
import { cn } from '@/lib/utils';

export function FigureFrame({
  src,
  alt,
  caption,
  figure,
  priority = false,
  aspect = 'aspect-[4/3]',
  className,
  sizes = '(max-width: 768px) 100vw, 800px',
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
    <figure className={cn('flex flex-col gap-3', className)}>
      <div
        className={cn(
          'relative overflow-hidden rounded-lg border border-border bg-surface',
          aspect,
        )}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      </div>
      {(caption || figure) && (
        <figcaption className="flex items-baseline gap-3 text-caption text-ink-muted">
          {figure && <span className="font-mono text-accent">{figure}</span>}
          {caption && <span>{caption}</span>}
        </figcaption>
      )}
    </figure>
  );
}
