'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';

const MOTION = 'screen and (prefers-reduced-motion: no-preference) and (forced-colors: none)';
/** How long the photo waits for the particle code before it shows without it. */
const PATIENCE_MS = 3000;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const loadParticles = () => import('./portrait-particles');
// Without `.js` the page has given up on scripts and is already showing the photo (app/layout.tsx).
const canPlay = () =>
  matchMedia(MOTION).matches && 'WebGL2RenderingContext' in window && document.documentElement.classList.contains('js');

/** Resolves as the title leaf of a first visit starts to lift, or at once when there is none. */
async function leafLifting() {
  const lift = document.querySelector('.home-intro')?.getAnimations()[0];
  if (!lift) return;
  const left = Number(lift.effect?.getTiming().delay ?? 0) - Number(lift.currentTime ?? 0);
  await Promise.race([wait(Math.max(0, left)), lift.finished.catch(() => undefined)]);
}

/**
 * The portrait, built by particles as the page opens. The photo stays hidden from the first paint
 * (`data-waiting`, globals.css) until the particles hand over to it, so it never shows ahead of them;
 * wherever they can't run it shows by itself. `backdrop` sits behind the figure, in the same box.
 */
export function HeroPortrait({ backdrop }: { backdrop?: ReactNode }) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [waiting, setWaiting] = useState(true);
  const canvas = useRef<HTMLCanvasElement>(null);

  // The code arrives alongside the photo rather than after it. A failure is reported below.
  useEffect(() => {
    if (canPlay()) loadParticles().catch(() => undefined);
  }, []);

  useEffect(() => {
    const layer = canvas.current;
    if (!image || !layer) return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    void (async () => {
      if (!canPlay()) return;
      await leafLifting();
      const particles = await Promise.race([loadParticles(), wait(PATIENCE_MS)]);
      if (cancelled || !particles || !canPlay()) return;
      stop = particles.playPortraitParticles(image, layer, matchMedia(MOTION));
    })()
      .catch((error: unknown) => {
        console.warn('Portrait particle reveal unavailable:', error);
      })
      .finally(() => {
        // Once playing, the particles hold the photo back themselves.
        if (!cancelled) setWaiting(false);
      });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [image]);

  return (
    <figure
      data-drift="-0.12"
      data-waiting={waiting || undefined}
      className="hero-portrait lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:self-center"
    >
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
        onError={() => setWaiting(false)}
      />
      <canvas ref={canvas} aria-hidden="true" className="portrait-particles" />
    </figure>
  );
}
