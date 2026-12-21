import { Container } from '@/components/ui/container';
import { Skeleton } from '@/components/ui/skeleton';

/** Generic page skeleton: a heading and a product-grid shape. Routes with other layouts add their own. */
export default function Loading() {
  return (
    <Container className="py-8 md:py-12">
      <span className="sr-only" role="status">
        Loading…
      </span>
      <Skeleton className="mb-6 h-9 w-2/3 max-w-sm" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="overflow-hidden rounded-card border border-line bg-surface">
            <Skeleton className="aspect-square rounded-none" />
            <div className="space-y-2 p-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-5 w-1/3" />
            </div>
          </div>
        ))}
      </div>
    </Container>
  );
}
