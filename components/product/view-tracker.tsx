'use client';
// Client component: counts one view per page load in the browser (bots that do not run scripts
// are not counted). The backend debounces repeats per visitor.

import { useEffect } from 'react';

import { beacon } from '@/lib/api/client';

export function ViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    beacon(`/products/${encodeURIComponent(slug)}/view`);
  }, [slug]);
  return null;
}
