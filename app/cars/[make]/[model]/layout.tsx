import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

import { getModels } from '@/lib/api/catalogue';

/**
 * Looks the model (the make is checked one level up) up before anything streams, so an unknown slug is a real 404 (the page's own
 * loading.tsx only wraps the page, not this layout). The lookup is cached and shared with the page.
 */
export default async function Layout({
  params,
  children,
}: {
  params: Promise<{ make: string; model: string }>;
  children: ReactNode;
}) {
  const { make, model } = await params;
  if (!(await getModels(make))?.some((m) => m.slug === model)) notFound();
  return children;
}
