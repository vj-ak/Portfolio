'use client';

import Image, { type ImageProps } from 'next/image';
import { useEffect, useRef, useState, type ImgHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

// Pictures that load after their page: while one is on its way its frame breathes (`.image-well`
// on the frame, globals.css), then the picture fades in. Only a picture still loading when it
// mounts waits; one already decoded (cached, or in before the page woke) shows at once, and
// without scripts nothing is ever hidden. First-screen pictures keep plain next/image.

function useReveal(src: unknown) {
  const ref = useRef<HTMLImageElement>(null);
  const [waiting, setWaiting] = useState(false);
  useEffect(() => {
    const img = ref.current;
    setWaiting(Boolean(img && !img.complete));
  }, [src]);
  return { ref, waiting, settle: () => setWaiting(false) };
}

export function RevealImage({ alt, className, onLoad, onError, ...props }: ImageProps) {
  const { ref, waiting, settle } = useReveal(props.src);
  return (
    <Image
      {...props}
      ref={ref}
      alt={alt}
      data-image={waiting ? 'waiting' : undefined}
      className={cn('image-reveal', className)}
      onLoad={(event) => {
        settle();
        onLoad?.(event);
      }}
      onError={(event) => {
        settle();
        onError?.(event);
      }}
    />
  );
}

/** The same for the Studio's plain thumbnails. */
export function RevealImg({ alt, className, onLoad, onError, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const { ref, waiting, settle } = useReveal(props.src);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      ref={ref}
      alt={alt}
      data-image={waiting ? 'waiting' : undefined}
      className={cn('image-reveal', className)}
      onLoad={(event) => {
        settle();
        onLoad?.(event);
      }}
      onError={(event) => {
        settle();
        onError?.(event);
      }}
    />
  );
}
