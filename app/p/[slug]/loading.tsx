import { Container } from '@/components/ui/container';
import { Skeleton } from '@/components/ui/skeleton';

/** Matches the product page's two columns so nothing jumps when it arrives. */
export default function Loading() {
  return (
    <Container className="py-4 md:py-8">
      <span className="sr-only" role="status">
        Loading product…
      </span>
      <Skeleton className="mb-3 h-5 w-2/3 max-w-sm" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10">
        <Skeleton className="aspect-square w-full" />
        <div className="space-y-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-9 w-4/5" />
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    </Container>
  );
}
