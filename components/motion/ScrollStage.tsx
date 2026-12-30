'use client';

import { useLayoutEffect, useState } from 'react';
import { onScrollFrame } from '@/lib/scroll-frame';
import { SCROLL_MOTION } from '@/lib/site';
import { InkField } from './InkField';

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * How much daylight shows at `p` of the way out of the first screen. No text colour reads on the greys
 * between 0.4 and 0.505, so the change steps over them, and the ink turns over at that same step.
 */
const daylight = (p: number) => (p < 0.5 ? p * 0.8 : 0.505 + (p - 0.5) * 0.99);
const groundName = (p: number) => (p <= 0 ? 'night' : p < 0.5 ? 'night-mix' : p < 1 ? 'day-mix' : 'day');

/** The share of a step spent arriving, and again leaving. */
const FADE = 0.1;
const STEP_RISE = 24;

function start() {
  const root = document.documentElement;
  const nights = document.querySelectorAll<HTMLElement>('[data-night]');
  const field = document.querySelector<HTMLElement>('.ink-field');
  const layers = [...document.querySelectorAll<HTMLElement>('[data-drift]')].map((el) => ({ el, drift: Number(el.dataset.drift) }));
  const glance = document.querySelector<HTMLElement>('.glance');
  const pin = glance?.querySelector<HTMLElement>('.glance-pin');
  const steps = [...(glance?.querySelectorAll<HTMLElement>('.glance-step') ?? [])];
  const notes = [...(glance?.querySelectorAll<HTMLElement>('.glance-note') ?? [])];
  const line = glance?.querySelector<HTMLElement>('.glance-line > span');

  root.setAttribute('data-scroll-motion', '');
  let screen = 1;
  let pinAt = 1;
  let travel = 1;
  let reach = 1;
  let ground = '';

  function measure() {
    screen = pin?.offsetHeight || window.innerHeight;
    pinAt = glance ? glance.getBoundingClientRect().top + window.scrollY : screen;
    travel = Math.max(1, (glance?.offsetHeight ?? 0) - screen);
    // A small portrait parts from its cards over a shorter distance.
    reach = window.innerWidth < 1024 ? 0.6 : 1;
  }

  function turnGround(name: string) {
    ground = name;
    // The new ink has to be there in this very frame, not ease in behind the ground.
    root.setAttribute('data-ground-turning', '');
    root.setAttribute('data-ground', name);
    void document.body.offsetHeight;
    root.removeAttribute('data-ground-turning');
  }

  function draw() {
    const y = window.scrollY;

    const p = clamp((y / screen - 0.1) / 0.75);
    const night = String(1 - daylight(p));
    nights.forEach((el) => (el.style.opacity = night));
    field?.style.setProperty('--turn', String(p));
    if (groundName(p) !== ground) turnGround(groundName(p));

    const left = Math.min(Math.max(0, y), pinAt);
    layers.forEach(({ el, drift }) => (el.style.transform = `translate3d(0, ${(left * drift * reach).toFixed(1)}px, 0)`));

    const q = clamp((y - pinAt) / travel);
    steps.forEach((step, i) => {
      const at = q * steps.length - i;
      const arrived = i === 0 ? 1 : clamp(at / FADE);
      const staying = i === steps.length - 1 ? 1 : clamp((1 - at) / FADE);
      const opacity = String(Math.min(arrived, staying));
      const transform = `translate3d(0, ${((1 - arrived) * STEP_RISE - (1 - staying) * STEP_RISE).toFixed(1)}px, 0)`;
      // A figure and the note beside it come and go together.
      for (const el of [step, notes[i]]) {
        if (!el) continue;
        el.style.opacity = opacity;
        el.style.transform = transform;
      }
    });
    if (line) line.style.transform = `scaleX(${q})`;
  }

  measure();
  const stop = onScrollFrame(draw);
  // Fonts, images and rotation move the pinned section; the page's own height tells of all of them.
  const resize = new ResizeObserver(() => {
    measure();
    draw();
  });
  resize.observe(document.body);

  return () => {
    stop();
    resize.disconnect();
    root.removeAttribute('data-scroll-motion');
    root.removeAttribute('data-ground');
    nights.forEach((el) => el.style.removeProperty('opacity'));
    layers.forEach(({ el }) => el.style.removeProperty('transform'));
    [...steps, ...notes, line].forEach((el) => {
      el?.style.removeProperty('opacity');
      el?.style.removeProperty('transform');
    });
  };
}

/**
 * Ties the home page to the scroll position: the ground turns from night to day as the first screen
 * leaves (light theme only), the hero's layers part, and "At a glance" holds for a screen while its
 * figures change. Everything is a function of where the page is, so it runs backward too, and the
 * browser keeps its own scrolling. With reduced motion none of it applies (globals.css, "Scroll stage").
 */
export function ScrollStage() {
  const [active, setActive] = useState(false);

  useLayoutEffect(() => {
    const motion = window.matchMedia(SCROLL_MOTION);
    let stop: (() => void) | undefined;
    const choose = () => {
      stop?.();
      setActive(motion.matches);
      stop = motion.matches ? start() : undefined;
    };
    choose();
    motion.addEventListener('change', choose);
    return () => {
      motion.removeEventListener('change', choose);
      stop?.();
    };
  }, []);

  return (
    <>
      <div aria-hidden="true" className="scroll-ground">
        <span data-night />
      </div>
      <div aria-hidden="true" className="ink-field pointer-events-none fixed inset-0 -z-[1] print:hidden">
        {active && <InkField />}
      </div>
    </>
  );
}
