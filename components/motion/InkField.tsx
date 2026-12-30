'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FiPause, FiPlay } from 'react-icons/fi';
import type { mountInkField } from './ink-field';

type Field = ReturnType<typeof mountInkField>;

export function InkField() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [playback, setPlayback] = useState<{ field: Field; slot: HTMLElement } | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const layer = canvas.current;
    const slot = document.getElementById('ink-control');
    if (!layer || !slot) return;
    const context = layer.getContext('webgl2', {
      alpha: true, depth: false, powerPreference: 'low-power',
    });
    if (!context) return;

    let cancelled = false;
    let field: Field | undefined;
    const dispose = () => {
      cancelled = true;
      layer.removeEventListener('webglcontextlost', lost);
      field?.dispose();
      field = undefined;
    };
    const lost = () => {
      dispose();
      setPlayback(null);
    };
    layer.addEventListener('webglcontextlost', lost);
    void import('./ink-field').then(({ mountInkField }) => {
      if (cancelled) return;
      field = mountInkField(layer, context, lost);
      setPlayback({ field, slot });
    }).catch((error: unknown) => {
      dispose();
      console.warn('Animated ink background unavailable:', error);
    });

    return dispose;
  }, []);

  const action = paused ? 'Play background animation' : 'Pause background animation';
  return (
    <>
      <canvas
        id="ink-field"
        ref={canvas}
        className={`h-full w-full transition-opacity duration-500 ${playback ? 'opacity-100' : 'opacity-0'}`}
      />
      {playback && createPortal(
        <button
          type="button"
          title={action}
          aria-label={action}
          aria-controls="ink-field"
          className="tap-target relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-ink-secondary transition-colors pointer:border-ink-muted pointer:text-ink"
          onClick={() => {
            playback.field.setPaused(!paused);
            setPaused(!paused);
          }}
        >
          {paused ? <FiPlay aria-hidden className="h-4 w-4" /> : <FiPause aria-hidden className="h-4 w-4" />}
        </button>,
        playback.slot,
      )}
    </>
  );
}
