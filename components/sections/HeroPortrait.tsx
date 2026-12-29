'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/** `backdrop` sits behind the figure, in the same box. */
export function HeroPortrait({ backdrop }: { backdrop?: ReactNode }) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const layer = canvas.current;
    if (!image || !layer) return;
    const preference = matchMedia('screen and (prefers-reduced-motion: no-preference) and (forced-colors: none)');
    if (!preference.matches || !window.WebGL2RenderingContext) return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    const intro = document.querySelector('.home-intro')?.getAnimations() ?? [];
    void Promise.all([
      import('./portrait-particles'),
      Promise.allSettled(intro.map((animation) => animation.finished)),
    ]).then(([{ playPortraitParticles }]) => {
      if (!cancelled) stop = playPortraitParticles(image, layer, preference);
    }).catch((error: unknown) => {
      console.warn('Portrait particle reveal unavailable:', error);
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [image]);

  return (
    <figure data-drift="-0.12" className="hero-portrait lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:self-center">
      {backdrop}
      {/* Eager and high priority, not `priority`: see FigureFrame for why. */}
      <Image
        src="/images/profile-pixels.webp"
        alt="Portrait of Vijay Akash M"
        fill
        loading="eager"
        fetchPriority="high"
        sizes="(max-width: 483px) 86vw, (max-width: 1023px) 416px, (max-width: 1443px) 41vw, 592px"
        className="portrait-photo object-contain"
        onLoad={({ currentTarget }) => setImage((first) => first ?? currentTarget)}
      />
      <canvas ref={canvas} aria-hidden="true" className="portrait-particles" />
    </figure>
  );
}
