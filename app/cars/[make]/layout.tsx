import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

import { getMakes } from '@/lib/api/catalogue';

/**
 * Looks the make up before anything streams, so an unknown slug is a real 404 (the page's own
 * loading.tsx only wraps the page, not this layout). The lookup is cached and shared with the page.
 */
export default async function Layout({
  params,
  children,
}: {
  params: Promise<{ make: string }>;
  children: ReactNode;
}) {
  const { make } = await params;
  if (!(await getMakes()).some((m) => m.slug === make)) notFound();
  return children;
}
