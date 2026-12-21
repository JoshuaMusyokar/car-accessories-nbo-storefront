import type { ElementType, ReactNode } from 'react';

import { cn } from '@/lib/cn';

/** Max 1280 px with 16 / 24 / 32 px gutters. */
export function Container({
  as: Tag = 'div',
  className,
  children,
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag className={cn('mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8', className)}>{children}</Tag>
  );
}
