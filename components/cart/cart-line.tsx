'use client';
// Client component: each line changes the cart through the API and shows the API's answer.

import { Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { ApiImage } from '@/components/ui/api-image';
import { errorMessage } from '@/lib/api/errors';
import type { CartItemDto } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { formatKsh } from '@/lib/format';

import { useCart } from './cart-provider';
import { Stepper } from './stepper';

function issueText(item: CartItemDto): string | null {
  switch (item.issue) {
    case 'UNAVAILABLE':
      return 'No longer available. Remove it to check out.';
    case 'OUT_OF_STOCK':
      return 'Out of stock. Remove it to check out.';
    case 'INSUFFICIENT_STOCK':
      return `Only ${item.maxQuantity} left. Lower the quantity to check out.`;
    default:
      return null;
  }
}

export function CartLine({ item, compact = false }: { item: CartItemDto; compact?: boolean }) {
  const { setQuantity, remove } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const issue = issueText(item);
  const buyable = item.issue !== 'UNAVAILABLE' && item.issue !== 'OUT_OF_STOCK';

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className={cn('flex gap-3 py-4', busy && 'opacity-70')} aria-busy={busy}>
      <Link
        href={`/p/${item.slug}`}
        tabIndex={-1}
        aria-hidden
        className={cn(
          'relative shrink-0 overflow-hidden rounded-btn bg-surface-2',
          compact ? 'size-16' : 'size-20 md:size-24',
        )}
      >
        <ApiImage image={item.image} alt="" sizes="96px" className="object-contain p-1.5" />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <Link
            href={`/p/${item.slug}`}
            className="line-clamp-2 text-sm font-medium text-ink hover:underline"
          >
            {item.name}
          </Link>
          <p className="shrink-0 text-right text-sm font-semibold text-ink tabular">
            {item.lineTotal > 0 ? formatKsh(item.lineTotal) : '–'}
          </p>
        </div>
        <p className="mt-0.5 text-xs text-ink-2 tabular">
          {formatKsh(item.unitPrice)} each
          {item.onSale && item.originalUnitPrice != null && (
            <>
              {' '}
              <s className="text-ink-3">
                <span className="sr-only">was </span>
                {formatKsh(item.originalUnitPrice)}
              </s>
            </>
          )}
        </p>
        {issue && <p className="mt-1 text-sm font-medium text-sale">{issue}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          {buyable && (
            <Stepper
              value={item.quantity}
              max={Math.max(item.quantity, Math.min(item.maxQuantity, 99))}
              onChange={(q) => void run(() => setQuantity(item.productId, q))}
              disabled={busy}
              label={`Quantity of ${item.name}`}
              size={compact ? 'sm' : 'md'}
            />
          )}
          {item.issue === 'INSUFFICIENT_STOCK' && item.maxQuantity > 0 && (
            <button
              type="button"
              onClick={() => void run(() => setQuantity(item.productId, item.maxQuantity))}
              disabled={busy}
              className="min-h-11 text-sm font-semibold underline underline-offset-4"
            >
              Change to {item.maxQuantity}
            </button>
          )}
          <button
            type="button"
            onClick={() => void run(() => remove(item.productId))}
            disabled={busy}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm text-ink-2 hover:text-ink"
          >
            <Trash2 aria-hidden className="size-4" />
            Remove<span className="sr-only"> {item.name}</span>
          </button>
        </div>
        <p aria-live="polite" className="text-sm text-sale">
          {error}
        </p>
      </div>
    </li>
  );
}
