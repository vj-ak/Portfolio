'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import { careerTime, experienceLength } from '@/lib/career';

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * The experience figure as a running counter. It starts from the server's clock, so it reads right
 * without scripts, and ticks only while it is on screen. Reduced motion keeps the date part and drops
 * the ticking clock; screen readers get one plain sentence that never interrupts them.
 */
export function LiveExperience({ label, startedAt }: { label: string; startedAt: number }) {
  const [now, setNow] = useState(startedAt);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!box.current) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      setNow(Date.now());
      timer = setTimeout(tick, 1000 - (Date.now() % 1000));
    };
    const seen = new IntersectionObserver(([entry]) => {
      clearTimeout(timer);
      if (entry.isIntersecting) tick();
    });
    seen.observe(box.current);
    return () => {
      seen.disconnect();
      clearTimeout(timer);
    };
  }, []);

  const time = careerTime(now);
  const figure: [number, string][] = [
    [time.years, 'y'],
    [time.months, 'mo'],
    [time.days, 'd'],
  ];

  return (
    <div ref={box} className="glance-step flex min-w-0 flex-col gap-2">
      <span className="font-display text-heading tabular-nums text-ink">
        <span className="sr-only">{experienceLength(time)}</span>
        <span aria-hidden="true">
          {figure.map(([value, unit], i) => (
            <Fragment key={unit}>
              {i > 0 && ' '}
              <span className="whitespace-nowrap">
                {value}
                <span className="ml-[0.08em] text-[max(0.4em,var(--text-label))] tracking-normal text-ink-secondary">{unit}</span>
              </span>
            </Fragment>
          ))}
        </span>
      </span>
      <span aria-hidden="true" className="font-mono text-label tabular-nums text-ink motion-reduce:hidden">
        {pad(time.hours)}h {pad(time.minutes)}m {pad(time.seconds)}s
      </span>
      <span className="max-w-[22ch] text-label text-ink-secondary [overflow-wrap:anywhere]">{label}</span>
    </div>
  );
}
