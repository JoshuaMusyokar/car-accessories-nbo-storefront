'use client';
// Client component: the latest few orders on the account overview (the customer's session).

import Link from 'next/link';

import { OrderBadges } from '@/components/orders/order-status';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchMyOrders } from '@/lib/api/account';
import { formatDate, formatKsh } from '@/lib/format';

import { useLoad } from './use-load';

export function RecentOrders() {
  const { state, reload } = useLoad((s) => fetchMyOrders(1, undefined, s), []);
  return (
    <section
      aria-labelledby="recent-orders"
      className="rounded-card border border-line bg-surface p-4"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="recent-orders" className="text-lg">
          Recent orders
        </h2>
        <Link
          href="/account/orders"
          className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4"
        >
          All orders
        </Link>
      </div>
      {state.status === 'loading' && (
        <div className="mt-2 space-y-2">
          <span role="status" className="sr-only">
            Loading recent orders…
          </span>
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      )}
      {state.status === 'error' && (
        <p role="alert" className="mt-2 text-sm text-ink">
          {state.message}{' '}
          <button
            type="button"
            onClick={reload}
            className="min-h-11 font-semibold underline underline-offset-4"
          >
            Try again
          </button>
        </p>
      )}
      {state.status === 'ready' &&
        (state.data.items.length === 0 ? (
          <p className="mt-2 text-sm text-ink-2">
            No orders yet.{' '}
            <Link href="/shop" className="font-semibold text-ink underline underline-offset-4">
              Start shopping
            </Link>
          </p>
        ) : (
          <ul className="mt-1 divide-y divide-line">
            {state.data.items.slice(0, 3).map((o) => (
              <li key={o.orderNumber}>
                <Link
                  href={`/account/orders/${encodeURIComponent(o.orderNumber)}`}
                  className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2.5 text-sm hover:underline"
                >
                  <span className="font-mono font-semibold text-ink">{o.orderNumber}</span>
                  <span className="text-ink-2">{formatDate(o.placedAt)}</span>
                  <OrderBadges status={o.status} payment={o.paymentStatus} />
                  <span className="ml-auto font-semibold text-ink tabular">
                    {formatKsh(o.total)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ))}
    </section>
  );
}
