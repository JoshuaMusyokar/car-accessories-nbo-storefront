import { cn } from '@/lib/cn';

/** Placeholder block; shape it with classes so it matches the content it stands in for. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn('animate-pulse rounded-sm bg-surface-2 motion-reduce:animate-none', className)}
    />
  );
}
