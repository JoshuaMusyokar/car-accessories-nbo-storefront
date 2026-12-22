'use client';
// Client component: the customer's orders need their session.

import { ChevronRight, Package } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useId, useState } from 'react';

import { OrderBadges } from '@/components/orders/order-status';
import { Button, buttonClasses } from '@/components/ui/button';
import { fetchMyOrders } from '@/lib/api/account';
import { errorMessage } from '@/lib/api/errors';
import type { OrderStatus, OrderSummaryDto, PageMeta } from '@/lib/api/types';
import { formatDate, formatKsh, plural } from '@/lib/format';
import { ORDER_STATUS_LABEL } from '@/lib/orders';

import { EmptyState, ListSkeleton, LoadError } from './load-states';

const FILTERS: (OrderStatus | '')[] = [
  '',
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
];

function OrderRow({ o }: { o: OrderSummaryDto }) {
  return (
    <li>
      <Link
        href={`/account/orders/${encodeURIComponent(o.orderNumber)}`}
        className="flex items-center gap-3 rounded-card border border-line bg-surface p-3 hover:border-ink-3"
      >
        <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-btn bg-surface-2">
          {o.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- the order's stored 400 px thumbnail
            <img src={o.imageUrl} alt="" loading="lazy" className="size-full object-contain p-1" />
          ) : (
            <Package aria-hidden className="size-6 text-ink-3" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-mono text-sm font-semibold text-ink">{o.orderNumber}</p>
          <p className="truncate text-sm text-ink-2">
            {o.firstItemName}
            {o.itemCount > 1 && ` and ${plural(o.itemCount - 1, 'more item')}`}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <OrderBadges status={o.status} payment={o.paymentStatus} />
            <span className="text-ink-2">{formatDate(o.placedAt)}</span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <span className="font-semibold text-ink tabular">{formatKsh(o.total)}</span>
          <ChevronRight aria-hidden className="size-4 text-ink-3" />
        </div>
      </Link>
    </li>
  );
}

export function OrdersList() {
  const id = useId();
  const [status, setStatus] = useState<OrderStatus | ''>('');
  const [items, setItems] = useState<OrderSummaryDto[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [state, setState] = useState<'loading' | 'more' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    setState(page === 1 ? 'loading' : 'more');
    fetchMyOrders(page, status || undefined, ctrl.signal)
      .then(({ items: next, meta: m }) => {
        setItems((prev) => (page === 1 ? next : [...prev, ...next]));
        setMeta(m);
        setState('ready');
      })
      .catch((err: unknown) => {
        if (ctrl.signal.aborted) return;
        setError(errorMessage(err));
        setState('error');
      });
    return () => ctrl.abort();
  }, [page, status, attempt]);

  const filter = (
    <div className="mb-4 max-w-xs">
      <label htmlFor={`${id}-status`} className="mb-1 block text-sm font-medium text-ink">
        Show
      </label>
      <select
        id={`${id}-status`}
        value={status}
        onChange={(e) => {
          setStatus(e.target.value as OrderStatus | '');
          setPage(1);
        }}
        className="h-12 w-full rounded-btn border border-line bg-surface px-3 text-[16px] text-ink"
      >
        {FILTERS.map((s) => (
          <option key={s} value={s}>
            {s ? ORDER_STATUS_LABEL[s] : 'All orders'}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div>
      <h1 className="mb-4 text-3xl">My orders</h1>
      {(items.length > 0 || status) && filter}
      {state === 'loading' && <ListSkeleton label="Loading your orders…" rows={3} />}
      {state === 'error' && page === 1 && (
        <LoadError message={error} onRetry={() => setAttempt((n) => n + 1)} />
      )}
      {state !== 'loading' && !(state === 'error' && page === 1) && (
        <>
          {items.length === 0 ? (
            <EmptyState
              title={
                status
                  ? `No orders that are ${ORDER_STATUS_LABEL[status].toLowerCase()}`
                  : 'No orders yet'
              }
              text={status ? undefined : 'When you place an order it will show up here.'}
              action={
                status ? (
                  <Button variant="secondary" onClick={() => setStatus('')}>
                    Show all orders
                  </Button>
                ) : (
                  <Link href="/shop" className={buttonClasses({})}>
                    Start shopping
                  </Link>
                )
              }
            />
          ) : (
            <ul className="space-y-2">
              {items.map((o) => (
                <OrderRow key={o.orderNumber} o={o} />
              ))}
            </ul>
          )}
          {meta && meta.page < meta.totalPages && (
            <div className="mt-4 text-center">
              {state === 'error' && <p className="mb-2 text-sm text-sale">{error}</p>}
              <Button
                variant="secondary"
                loading={state === 'more'}
                onClick={() =>
                  state === 'error' ? setAttempt((n) => n + 1) : setPage((p) => p + 1)
                }
              >
                {state === 'error' ? 'Try again' : 'Show more orders'}
              </Button>
            </div>
          )}
          <p aria-live="polite" className="sr-only">
            {meta ? `Showing ${items.length} of ${meta.total} orders` : ''}
          </p>
        </>
      )}
    </div>
  );
}
