'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

/** True while the home hero's main button is on screen, so the top bar's can stay quiet beside it. */
export function useHeroAction() {
  const home = usePathname() === '/';
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const actions = home && document.getElementById('hero-actions');
    if (!actions) return;
    const observer = new IntersectionObserver((entries) => setInView(entries[entries.length - 1].isIntersecting));
    observer.observe(actions);
    return () => observer.disconnect();
  }, [home]);

  return home && inView;
}
