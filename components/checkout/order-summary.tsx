import Link from 'next/link';

import { CartTotals } from '@/components/cart/cart-summary';
import { ApiImage } from '@/components/ui/api-image';
import type { CartDto, QuoteDto } from '@/lib/api/types';
import { formatKsh } from '@/lib/format';

import { QuoteTotals } from './review-step';

/** The cart's lines and totals; once there is a quote, its totals (with delivery) replace them. */
export function OrderSummary({ cart, quote }: { cart: CartDto; quote: QuoteDto | null }) {
  const items = quote?.items ?? cart.items;
  return (
    <div className="space-y-3">
      <ul className="divide-y divide-line">
        {items.map((item) => (
          <li key={item.productId} className="flex items-center gap-3 py-2">
            <div className="relative size-12 shrink-0">
              <div className="relative size-full overflow-hidden rounded-btn bg-surface-2">
                <ApiImage image={item.image} alt="" sizes="48px" className="object-contain p-1" />
              </div>
              <span className="absolute -top-1 -right-1 inline-flex min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[11px] font-bold text-surface">
                <span className="sr-only">Quantity </span>
                {item.quantity}
              </span>
            </div>
            <p className="line-clamp-2 min-w-0 flex-1 text-sm text-ink">{item.name}</p>
            <p className="shrink-0 text-sm text-ink tabular">{formatKsh(item.lineTotal)}</p>
          </li>
        ))}
      </ul>
      {quote ? <QuoteTotals quote={quote} /> : <CartTotals cart={cart} />}
      <Link
        href="/cart"
        className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4"
      >
        Edit cart
      </Link>
    </div>
  );
}
