import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

import { getCategory } from '@/lib/api/catalogue';

/**
 * Looks the category up before anything streams, so an unknown slug is a real 404 (the page's own
 * loading.tsx only wraps the page, not this layout). The lookup is cached and shared with the page.
 */
export default async function Layout({
  params,
  children,
}: {
  params: Promise<{ slug: string }>;
  children: ReactNode;
}) {
  if (!(await getCategory((await params).slug))) notFound();
  return children;
}
