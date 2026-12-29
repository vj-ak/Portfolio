'use client';

import { useEffect, useRef, useState } from 'react';

// The customers the work is for, then the cloud, tools and AI models behind it. The last card is in front
// and shows the most. Drawn by scripts/generate-work-cards.mjs.
const CARDS = ['customers', 'cloud', 'copilot', 'tools', 'models'].map((name) => `/images/work-cards/${name}.webp`);
const STILL = '/images/work-cards/still-stack.webp';
const MOTION = 'screen and (prefers-reduced-motion: no-preference) and (forced-colors: none)';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Resolves once the text, the page's own files and the portrait's entrance are done. */
async function afterFirstScreen() {
  if (document.readyState !== 'complete') {
    await new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));
  }
  await document.fonts.ready;
  const intro = document.querySelector('.home-intro')?.getAnimations() ?? [];
  await Promise.allSettled(intro.map((animation) => animation.finished));
  await wait(1100);
}

/**
 * A fan of glass cards behind the portrait, one picture each. Decorative: the tools
 * band and "How I work" list the same products in words. A still of the fan stands in when the visitor
 * prefers reduced motion or WebGL 2 isn't available.
 */
export function WorkFan() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<'waiting' | 'live' | 'still'>('waiting');

  useEffect(() => {
    const motion = matchMedia(MOTION);
    const choose = () => setMode(motion.matches ? 'live' : 'still');
    choose();
    motion.addEventListener('change', choose);
    return () => motion.removeEventListener('change', choose);
  }, []);

  useEffect(() => {
    const layer = canvas.current;
    if (mode !== 'live' || !layer) return;
    const controller = new AbortController();
    let dispose: (() => void) | undefined;
    const showStill = () => {
      if (!controller.signal.aborted) setMode('still');
    };
    void (async () => {
      await afterFirstScreen();
      if (controller.signal.aborted) return;
      // Asked for before the 3D code, which a browser without it never downloads.
      const context = layer.getContext('webgl2', {
        alpha: true, antialias: true, failIfMajorPerformanceCaveat: true, powerPreference: 'low-power',
      });
      if (!context) return showStill();
      const { mountWorkFan } = await import('./work-fan');
      if (controller.signal.aborted) return;
      dispose = await mountWorkFan(layer, context, CARDS, controller.signal, showStill);
      if (controller.signal.aborted) dispose?.();
    })().catch((error: unknown) => {
      console.warn('3D work cards unavailable, showing the still:', error);
      showStill();
    });
    return () => {
      controller.abort();
      dispose?.();
    };
  }, [mode]);

  return (
    <div aria-hidden="true" data-drift="0.3" className="work-fan">
      {mode === 'live' && <canvas ref={canvas} />}
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
      {mode === 'still' && <img src={STILL} alt="" decoding="async" />}
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={STILL} alt="" />
      </noscript>
    </div>
  );
}
