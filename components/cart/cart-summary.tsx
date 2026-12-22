import { Truck } from 'lucide-react';
import Link from 'next/link';

import { buttonClasses } from '@/components/ui/button';
import type { CartDto } from '@/lib/api/types';
import { formatKsh } from '@/lib/format';

/** Free-delivery progress from the API's own numbers (threshold and amount still to go). */
export function FreeDeliveryProgress({ cart }: { cart: CartDto }) {
  if (cart.freeDelivery)
    return (
      <p className="flex items-center gap-2 text-sm font-medium text-success">
        <Truck aria-hidden className="size-4" />
        Your order qualifies for free delivery
      </p>
    );
  if (cart.amountToFreeDelivery == null || cart.freeDeliveryThreshold == null) return null;
  const done = Math.max(
    0,
    Math.min(100, (1 - cart.amountToFreeDelivery / cart.freeDeliveryThreshold) * 100),
  );
  return (
    <div className="text-sm">
      <p className="flex items-center gap-2 text-ink">
        <Truck aria-hidden className="size-4 shrink-0 text-ink-2" />
        <span>
          Add <span className="font-semibold tabular">{formatKsh(cart.amountToFreeDelivery)}</span>{' '}
          more for free delivery
        </span>
      </p>
      <div
        role="progressbar"
        aria-label="Towards free delivery"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(done)}
        className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2"
      >
        <div className="h-full rounded-full bg-accent" style={{ width: `${done}%` }} />
      </div>
    </div>
  );
}

/** Totals exactly as the API computed them; delivery is added at checkout. */
export function CartTotals({ cart }: { cart: CartDto }) {
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between gap-3">
        <dt className="text-ink-2">
          Subtotal ({cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'})
        </dt>
        <dd className="text-ink tabular">{formatKsh(cart.subtotal)}</dd>
      </div>
      {cart.discountTotal > 0 && (
        <div className="flex justify-between gap-3">
          <dt className="text-ink-2">Discount{cart.coupon ? ` (${cart.coupon.code})` : ''}</dt>
          <dd className="font-medium text-success tabular">−{formatKsh(cart.discountTotal)}</dd>
        </div>
      )}
      <div className="flex justify-between gap-3 border-t border-line pt-2 text-base">
        <dt className="font-semibold text-ink">Total</dt>
        <dd className="font-bold text-ink tabular">{formatKsh(cart.total)}</dd>
      </div>
      <p className="text-xs text-ink-2">Delivery is worked out at checkout.</p>
    </dl>
  );
}

/** "Checkout", or why the shopper cannot check out yet. */
export function CheckoutButton({ cart, block = true }: { cart: CartDto; block?: boolean }) {
  if (!cart.canCheckout)
    return (
      <div>
        <span
          aria-disabled="true"
          className={buttonClasses({ size: 'lg', block, className: 'cursor-not-allowed' })}
        >
          Checkout
        </span>
        <p className="mt-1 text-sm text-sale">
          {cart.items.length === 0
            ? 'Your cart is empty.'
            : 'Fix the items marked above to check out.'}
        </p>
      </div>
    );
  return (
    <Link href="/checkout" className={buttonClasses({ size: 'lg', block })}>
      Checkout
    </Link>
  );
}
