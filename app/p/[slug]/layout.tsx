import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

import { getProduct } from '@/lib/api/product';

/**
 * Looks the product up before anything streams, so an unknown or hidden product is a real 404
 * (loading.tsx only wraps the page). The lookup is cached and shared with the page.
 */
export default async function Layout({
  params,
  children,
}: {
  params: Promise<{ slug: string }>;
  children: ReactNode;
}) {
  if (!(await getProduct((await params).slug))) notFound();
  return children;
}
