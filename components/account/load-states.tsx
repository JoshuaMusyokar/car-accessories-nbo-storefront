import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

/** Rows of skeletons with a screen-reader message. */
export function ListSkeleton({
  label,
  rows = 3,
  height = 'h-24',
}: {
  label: string;
  rows?: number;
  height?: string;
}) {
  return (
    <div className="space-y-3">
      <span role="status" className="sr-only">
        {label}
      </span>
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className={`${height} w-full`} />
      ))}
    </div>
  );
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-card border border-line bg-surface p-5">
      <p className="text-ink">{message}</p>
      <Button variant="secondary" className="mt-3" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

export function EmptyState({
  title,
  text,
  action,
}: {
  title: string;
  text?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-card border border-line bg-surface p-8 text-center">
      <p className="text-lg font-semibold text-ink">{title}</p>
      {text && <p className="mt-1 text-sm text-ink-2">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
