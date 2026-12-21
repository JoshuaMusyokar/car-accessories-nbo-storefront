import { cn } from '@/lib/cn';
import type { PricingDto } from '@/lib/api/types';
import { formatKsh } from '@/lib/format';

/**
 * Shows the API's pricing as-is: price, struck original and the discount percent.
 * Nothing is computed here.
 */
export function Price({
  pricing,
  size = 'md',
  showPercent = true,
  className,
}: {
  pricing: Pick<PricingDto, 'price' | 'originalPrice' | 'onSale' | 'discountPercent'>;
  size?: 'sm' | 'md' | 'lg';
  showPercent?: boolean;
  className?: string;
}) {
  const { price, originalPrice, onSale, discountPercent } = pricing;
  const sale = onSale && originalPrice != null;
  return (
    <p className={cn('flex flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular', className)}>
      <span
        className={cn(
          'font-bold text-ink',
          size === 'sm' && 'text-base',
          size === 'md' && 'text-lg',
          size === 'lg' && 'text-[clamp(1.5rem,1.3rem+0.8vw,1.875rem)]',
        )}
      >
        {sale && <span className="sr-only">Now </span>}
        {formatKsh(price)}
      </span>
      {sale && (
        <>
          <s className={cn('text-ink-3', size === 'lg' ? 'text-base' : 'text-sm')}>
            <span className="sr-only">Was </span>
            {formatKsh(originalPrice)}
          </s>
          {showPercent && discountPercent != null && (
            <span className="text-sm font-semibold text-sale">
              -{discountPercent}%<span className="sr-only"> off</span>
            </span>
          )}
        </>
      )}
    </p>
  );
}
