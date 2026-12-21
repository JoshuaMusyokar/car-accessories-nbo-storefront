import { ProductCardSkeleton } from '@/components/product/product-card';
import { Container } from '@/components/ui/container';
import { Skeleton } from '@/components/ui/skeleton';

/** Matches CatalogueView's layout so nothing jumps when the products arrive. */
export function CatalogueSkeleton() {
  return (
    <Container className="py-5 md:py-8">
      <span className="sr-only" role="status">
        Loading products…
      </span>
      <Skeleton className="mb-5 h-9 w-2/3 max-w-xs" />
      <div className="lg:grid lg:grid-cols-[260px_1fr] lg:gap-8">
        <div className="hidden space-y-4 lg:block">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-11 w-full" />
            </div>
          ))}
        </div>
        <div>
          <div className="mb-4 flex gap-2 lg:justify-end">
            <Skeleton className="h-11 flex-1 lg:hidden" />
            <Skeleton className="h-11 flex-1 lg:w-56 lg:flex-none" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 xl:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </Container>
  );
}
