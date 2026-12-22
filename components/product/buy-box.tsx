'use client';
// Client component: quantity, Add to cart (the visitor's browser cart) and the phone sticky bar,
// which share one quantity and one pending state.

import { Check, MessageCircle, Minus, Plus, ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';

import { useCart } from '@/components/cart/cart-provider';
import { Button, buttonClasses } from '@/components/ui/button';
import { Price } from '@/components/ui/price';
import { errorMessage } from '@/lib/api/errors';
import type { ProductDetailDto } from '@/lib/api/types';
import { formatKsh, plural, whatsappHref } from '@/lib/format';

/** The cart allows up to 99 of one product (cart.service.ts); low stock caps it lower. */
const MAX = 99;

type Status =
  | { kind: 'idle' }
  | { kind: 'adding' }
  | { kind: 'added'; quantity: number; itemCount: number }
  | { kind: 'error'; message: string };

export function BuyBox({
  product,
  productUrl,
  whatsappNumber,
}: {
  product: Pick<
    ProductDetailDto,
    | 'id'
    | 'name'
    | 'sku'
    | 'price'
    | 'originalPrice'
    | 'onSale'
    | 'discountPercent'
    | 'stockStatus'
    | 'lowStockQuantity'
  >;
  productUrl: string;
  whatsappNumber: string | null;
}) {
  const ids = useId();
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const mainButton = useRef<HTMLDivElement>(null);
  const [showSticky, setShowSticky] = useState(false);

  const soldOut = product.stockStatus === 'OUT_OF_STOCK';
  const max = Math.max(1, Math.min(MAX, product.lowStockQuantity ?? MAX));

  // Phones: once the main button scrolls above the viewport, a bar with price and Add to cart
  // takes the bottom tabs' place (CSS hides them while html[data-sticky-buy] is set). A scroll
  // check rather than an IntersectionObserver: a jump from above to below the button (back to top,
  // a "#reviews" link) never intersects, so an observer would leave the bar showing.
  useEffect(() => {
    const el = mainButton.current;
    if (!el || soldOut) return;
    let frame = 0;
    const check = () => {
      frame = 0;
      setShowSticky(el.getBoundingClientRect().bottom < 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [soldOut]);

  useEffect(() => {
    const root = document.documentElement;
    if (showSticky) root.dataset.stickyBuy = '';
    else delete root.dataset.stickyBuy;
    return () => {
      delete root.dataset.stickyBuy;
    };
  }, [showSticky]);

  const addToCart = async () => {
    if (status.kind === 'adding') return;
    setStatus({ kind: 'adding' });
    try {
      const cart = await add(product.id, qty);
      setStatus({ kind: 'added', quantity: qty, itemCount: cart.itemCount });
    } catch (err) {
      setStatus({ kind: 'error', message: errorMessage(err) });
    }
  };

  const ask = whatsappNumber
    ? whatsappHref(
        whatsappNumber,
        soldOut
          ? `Hi, is ${product.name} (${product.sku}) coming back in stock? ${productUrl}`
          : `Hi, I have a question about ${product.name} (${product.sku}): ${productUrl}`,
      )
    : null;

  const step = (delta: number) => {
    setQty((q) => Math.max(1, Math.min(max, q + delta)));
    if (status.kind !== 'adding') setStatus({ kind: 'idle' });
  };

  return (
    <div className="space-y-3">
      {!soldOut && (
        <div className="flex items-center gap-3">
          <span id={`${ids}-qty`} className="text-sm font-medium text-ink-2">
            Quantity
          </span>
          <div
            role="group"
            aria-labelledby={`${ids}-qty`}
            className="inline-flex items-center rounded-btn border border-line bg-surface"
          >
            <button
              type="button"
              onClick={() => step(-1)}
              disabled={qty <= 1}
              className="inline-flex size-11 items-center justify-center rounded-l-btn hover:bg-surface-2 disabled:opacity-40"
            >
              <Minus aria-hidden className="size-4" />
              <span className="sr-only">One fewer</span>
            </button>
            <output aria-live="polite" className="w-10 text-center font-semibold tabular">
              {qty}
            </output>
            <button
              type="button"
              onClick={() => step(1)}
              disabled={qty >= max}
              className="inline-flex size-11 items-center justify-center rounded-r-btn hover:bg-surface-2 disabled:opacity-40"
            >
              <Plus aria-hidden className="size-4" />
              <span className="sr-only">One more</span>
            </button>
          </div>
        </div>
      )}

      <div ref={mainButton} className="grid gap-2 sm:grid-cols-[1fr_auto]">
        {soldOut ? (
          <Button size="lg" block disabled>
            Out of stock
          </Button>
        ) : (
          <Button size="lg" block loading={status.kind === 'adding'} onClick={addToCart}>
            <ShoppingCart aria-hidden className="size-5" />
            Add to cart
          </Button>
        )}
        {ask && (
          <a
            href={ask}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses({ variant: 'whatsapp', size: 'lg', block: true })}
          >
            <MessageCircle aria-hidden className="size-5" />
            {soldOut ? 'Ask when it’s back' : 'Ask on WhatsApp'}
            <span className="sr-only"> (opens WhatsApp)</span>
          </a>
        )}
      </div>

      <div aria-live="polite" role="status">
        {status.kind === 'added' && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-card border border-success/40 bg-success/10 p-3 text-sm">
            <p className="flex items-center gap-2 font-medium text-ink">
              <Check aria-hidden className="size-4 text-success" />
              Added {status.quantity > 1 ? `${status.quantity} ` : ''}to your cart (
              {plural(status.itemCount, 'item')})
            </p>
            <Link
              href="/cart"
              className="ml-auto font-semibold text-ink underline underline-offset-4"
            >
              View cart
            </Link>
          </div>
        )}
        {status.kind === 'error' && (
          <p className="rounded-card border border-sale/40 bg-sale/10 p-3 text-sm text-ink">
            {status.message}
          </p>
        )}
      </div>

      {showSticky && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface px-4 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgb(0_0_0/0.08)] md:hidden">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-ink-2">
                {product.name}
                {qty > 1 && <span className="tabular"> × {qty}</span>}
              </p>
              <Price pricing={product} size="sm" showPercent={false} />
            </div>
            <Button
              size="lg"
              loading={status.kind === 'adding'}
              onClick={addToCart}
              aria-label={`Add to cart, ${formatKsh(product.price)}`}
            >
              {status.kind === 'added' ? (
                <Check aria-hidden className="size-5" />
              ) : (
                <ShoppingCart aria-hidden className="size-5" />
              )}
              {status.kind === 'added' ? 'Added' : 'Add'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
