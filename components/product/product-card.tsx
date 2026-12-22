import Link from 'next/link';

import { ApiImage } from '@/components/ui/api-image';
import { Badge } from '@/components/ui/badge';
import { Price } from '@/components/ui/price';
import type { ProductCardDto } from '@/lib/api/types';
import { cn } from '@/lib/cn';

import { CardAdd, CardHeart } from './card-actions';
import { Rating } from './rating';
import { StockHint } from './stock-hint';

export const CARD_IMAGE_SIZES =
  '(min-width: 1280px) 290px, (min-width: 1024px) 23vw, (min-width: 640px) 31vw, 46vw';

/**
 * The most-used component. The whole card is one link; the wishlist heart and "Add to cart" are
 * separate buttons above it. `heart={false}` drops the heart (the wishlist page has Remove);
 * `actions={false}` drops both.
 */
export function ProductCard({
  product: p,
  priority = false,
  actions = true,
  heart = true,
  className,
}: {
  product: ProductCardDto;
  priority?: boolean;
  actions?: boolean;
  heart?: boolean;
  className?: string;
}) {
  const out = p.stockStatus === 'OUT_OF_STOCK';
  return (
    <article
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface',
        'transition-[border-color,box-shadow] duration-150 hover:border-ink-3 hover:shadow-sm',
        className,
      )}
    >
      <div className="relative aspect-square bg-surface-2">
        <ApiImage
          image={p.image}
          alt={p.image?.alt ?? ''}
          sizes={CARD_IMAGE_SIZES}
          priority={priority}
          className={cn('object-contain p-3', out && 'opacity-60')}
        />
        {(p.onSale || p.badge) && (
          <div className="absolute top-2 left-2 flex flex-col items-start gap-1">
            {p.onSale && p.discountPercent != null && (
              <Badge tone="sale">
                -{p.discountPercent}%<span className="sr-only"> off</span>
              </Badge>
            )}
            {p.badge && <Badge tone="dark">{p.badge}</Badge>}
          </div>
        )}
        {actions && heart && <CardHeart product={p} />}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        {p.brand && (
          <p className="text-[11px] font-semibold tracking-wide text-ink-3 uppercase">
            {p.brand.name}
          </p>
        )}
        <h3 className="line-clamp-2 font-sans text-sm leading-snug font-medium tracking-normal">
          {/* The stretched link makes the whole card tappable while keeping one focus stop. */}
          <Link
            href={`/p/${p.slug}`}
            className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent"
          >
            {p.name}
          </Link>
        </h3>
        <Rating average={p.ratingAverage} count={p.ratingCount} />
        <div className="mt-auto pt-1">
          <Price pricing={p} size="sm" showPercent={false} />
          <StockHint status={p.stockStatus} />
          {actions && <CardAdd product={p} />}
        </div>
      </div>
    </article>
  );
}

/** Same footprint as the card, for loading states. */
export function ProductCardSkeleton() {
  return (
    <div aria-hidden className="overflow-hidden rounded-card border border-line bg-surface">
      <div className="aspect-square animate-pulse bg-surface-2 motion-reduce:animate-none" />
      <div className="space-y-2 p-3">
        <div className="h-3 w-1/3 animate-pulse rounded-sm bg-surface-2" />
        <div className="h-4 w-full animate-pulse rounded-sm bg-surface-2" />
        <div className="h-4 w-2/3 animate-pulse rounded-sm bg-surface-2" />
        <div className="h-5 w-1/2 animate-pulse rounded-sm bg-surface-2" />
      </div>
    </div>
  );
}
