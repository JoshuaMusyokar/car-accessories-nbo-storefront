'use client';
// Client component: the cart belongs to this browser (guest token or session), so it is loaded
// here rather than on the server.

import { ShoppingCart } from 'lucide-react';
import Link from 'next/link';

import { Button, buttonClasses } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { plural } from '@/lib/format';

import { CartLine } from './cart-line';
import { useCart } from './cart-provider';
import { CartTotals, CheckoutButton, FreeDeliveryProgress } from './cart-summary';
import { CouponForm } from './coupon-form';

export function CartView() {
  const { cart, status, error, reload } = useCart();
  const items = cart?.items ?? [];

  const heading = (
    <div className="mb-4 flex items-baseline justify-between gap-3">
      <h1 className="text-3xl">Your cart</h1>
      {items.length > 0 && cart && (
        <p className="text-sm text-ink-2">{plural(cart.itemCount, 'item')}</p>
      )}
    </div>
  );

  if (status === 'idle' || (status === 'loading' && !cart))
    return (
      <>
        {heading}
        <span role="status" className="sr-only">
          Loading your cart…
        </span>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-4">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="size-20 shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="h-11 w-32" />
                </div>
              </div>
            ))}
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      </>
    );

  if (status === 'error' && !cart)
    return (
      <>
        {heading}
        <div role="alert" className="rounded-card border border-line bg-surface p-5">
          <p className="text-ink">{error ?? 'Your cart could not be loaded.'}</p>
          <Button variant="secondary" className="mt-3" onClick={reload}>
            Try again
          </Button>
        </div>
      </>
    );

  if (!cart || items.length === 0)
    return (
      <>
        {heading}
        <div className="rounded-card border border-line bg-surface p-8 text-center">
          <ShoppingCart aria-hidden className="mx-auto size-9 text-ink-3" />
          <p className="mt-2 text-lg font-semibold text-ink">Your cart is empty</p>
          <p className="mt-1 text-sm text-ink-2">
            Find something for your car and it will show up here.
          </p>
          <Link href="/shop" className={buttonClasses({ className: 'mt-4' })}>
            Browse accessories
          </Link>
        </div>
      </>
    );

  return (
    <>
      {heading}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-10">
        <section aria-label="Items">
          <ul className="divide-y divide-line border-y border-line">
            {items.map((item) => (
              <CartLine key={item.productId} item={item} />
            ))}
          </ul>
          <Link
            href="/shop"
            className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4"
          >
            Continue shopping
          </Link>
        </section>
        <section
          aria-labelledby="summary"
          className="space-y-4 rounded-card border border-line bg-surface p-4 lg:sticky lg:top-[calc(var(--header-h,116px)+1rem)]"
        >
          <h2 id="summary" className="text-xl">
            Order summary
          </h2>
          <FreeDeliveryProgress cart={cart} />
          <CouponForm coupon={cart.coupon} />
          <CartTotals cart={cart} />
          <CheckoutButton cart={cart} />
        </section>
      </div>
    </>
  );
}
