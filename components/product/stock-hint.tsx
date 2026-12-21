import type { StockStatus } from '@/lib/api/types';
import { cn } from '@/lib/cn';

/** Stock as text with a dot (never colour alone). In-stock products show nothing on cards. */
export function StockHint({
  status,
  lowStockQuantity,
  showInStock = false,
  className,
}: {
  status: StockStatus;
  /** Only on the product page: "Only 3 left". */
  lowStockQuantity?: number | null;
  showInStock?: boolean;
  className?: string;
}) {
  if (status === 'IN_STOCK' && !showInStock) return null;
  const { label, tone } =
    status === 'OUT_OF_STOCK'
      ? { label: 'Out of stock', tone: 'bg-ink-3 text-ink-3' }
      : status === 'LOW_STOCK'
        ? {
            label: lowStockQuantity ? `Only ${lowStockQuantity} left` : 'Only a few left',
            tone: 'bg-warning text-warning',
          }
        : { label: 'In stock', tone: 'bg-success text-success' };
  const [dot, text] = tone.split(' ');
  return (
    <p className={cn('flex items-center gap-1.5 text-xs font-medium', text, className)}>
      <span aria-hidden className={cn('size-1.5 rounded-full', dot)} />
      {label}
    </p>
  );
}
