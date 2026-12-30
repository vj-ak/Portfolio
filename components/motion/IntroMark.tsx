'use client';

import { useEffect, useRef } from 'react';

const spine = 'M28 43 92 157 156 43';

export function VMark({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute inset-0 size-full"
      viewBox="0 0 200 200"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {compact && (
        // Four contours from the open fold are enough to resolve the engraving at top-bar scale.
        <g className="mark-fold" strokeWidth="3.5">
          <path d="M46 25C80 66 87 50 77 91C75 106 80 119 91 136C86 112 91 103 105 93C130 77 136 47 137 25" />
          <path d="M36 34C58 62 66 67 69 91C72 112 81 133 92 147C96 126 103 110 116 97C133 79 142 56 147 34" />
          <path d="M20 51C29 76 42 99 57 113C77 132 87 150 92 166C116 140 123 121 129 103C136 78 151 68 164 51" />
          <path
            d="M13 58C20 86 42 110 58 124C81 142 88 153 93 175C120 147 126 128 131 107C135 85 151 77 172 58"
            stroke="var(--color-accent)"
          />
        </g>
      )}
      <path className="mark-spine" d={spine} pathLength="1" strokeWidth={compact ? 9 : 1.5} />
      {compact && <path className="mark-glint" d={spine} pathLength="1" strokeWidth="9" />}
      <circle cx="166" cy="151" r={compact ? 11 : 9} stroke="none" fill="var(--color-spark)" />
    </svg>
  );
}

export function IntroMark() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const layer = canvas.current;
    const lift = layer?.closest('.home-intro')?.getAnimations()[0];
    if (!layer || !lift || lift.playState === 'finished' || document.hidden || !('WebGL2RenderingContext' in window)) return;

    let stopped = false;
    let dispose: (() => void) | undefined;
    function stop() {
      if (stopped) return;
      stopped = true;
      document.removeEventListener('visibilitychange', stop);
      layer?.removeEventListener('webglcontextlost', stop);
      dispose?.();
    }

    // The CSS lift owns the deadline, even when it is cancelled by a tap before hydration.
    void lift.finished.then(stop, stop);
    document.addEventListener('visibilitychange', stop);
    layer.addEventListener('webglcontextlost', stop);
    void import('./intro-mark')
      .then(({ playIntroMark }) => {
        if (!stopped) dispose = playIntroMark(layer, lift, stop);
      })
      .catch((error: unknown) => {
        stop();
        console.warn('Splash engraving unavailable, keeping the vector mark:', error);
      });
    return stop;
  }, []);

  return (
    <div className="home-intro-mark pointer-events-none relative col-span-2 col-start-3 row-start-1 aspect-square justify-self-center lg:col-span-6 lg:col-start-7">
      <canvas ref={canvas} className="absolute inset-0 size-full" />
      <VMark />
    </div>
  );
}
