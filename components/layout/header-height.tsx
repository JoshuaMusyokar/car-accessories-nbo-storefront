'use client';
// Client component: publishes the sticky header's height as --header-h, so other sticky bars
// (catalogue filters) sit right under it whatever the header shows (car chip, category row).

import { useEffect } from 'react';

export function HeaderHeight({ target }: { target: string }) {
  useEffect(() => {
    const el = document.getElementById(target);
    if (!el) return;
    const set = () =>
      document.documentElement.style.setProperty('--header-h', `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, [target]);
  return null;
}
