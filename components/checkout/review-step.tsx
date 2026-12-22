'use client';
// Client component: shows the live quote and places the order.

import { AlertTriangle, Banknote } from 'lucide-react';
import Link from 'next/link';
import { useId } from 'react';

import { ApiImage } from '@/components/ui/api-image';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { ErrorDetail, QuoteDto } from '@/lib/api/types';
import { loginHref } from '@/lib/auth/next-path';
import { formatKsh } from '@/lib/format';

/** Where each kind of quote problem is fixed. */
function ProblemFix({ problem, onDelivery }: { problem: ErrorDetail; onDelivery: () => void }) {
  const link = 'font-semibold text-ink underline underline-offset-4';
  if (problem.path === 'deliveryZoneId')
    return (
      <button type="button" onClick={onDelivery} className={`${link} min-h-11`}>
        Change delivery
      </button>
    );
  if (problem.path === 'account')
    return (
      <Link href={loginHref('/checkout')} className={link}>
        Sign in
      </Link>
    );
  return (
    <Link href="/cart" className={link}>
      Fix in your cart
    </Link>
  );
}

export function QuoteTotals({ quote }: { quote: QuoteDto }) {
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between gap-3">
        <dt className="text-ink-2">
          Subtotal ({quote.itemCount} {quote.itemCount === 1 ? 'item' : 'items'})
        </dt>
        <dd className="shrink-0 whitespace-nowrap text-ink tabular">{formatKsh(quote.subtotal)}</dd>
      </div>
      {quote.discountTotal > 0 && (
        <div className="flex justify-between gap-3">
          <dt className="text-ink-2">Discount{quote.coupon ? ` (${quote.coupon.code})` : ''}</dt>
          <dd className="shrink-0 font-medium whitespace-nowrap text-success tabular">
            −{formatKsh(quote.discountTotal)}
          </dd>
        </div>
      )}
      <div className="flex justify-between gap-3">
        <dt className="text-ink-2">
          {quote.deliveryMethod === 'PICKUP'
            ? 'Pickup'
            : `Delivery${quote.deliveryZone ? ` (${quote.deliveryZone.name})` : ''}`}
        </dt>
        <dd className="shrink-0 whitespace-nowrap text-ink tabular">
          {quote.deliveryFee == null
            ? 'Choose an area'
            : quote.deliveryFee === 0
              ? 'Free'
              : formatKsh(quote.deliveryFee)}
        </dd>
      </div>
      <div className="flex justify-between gap-3 border-t border-line pt-2 text-base">
        <dt className="font-semibold text-ink">Total</dt>
        <dd className="shrink-0 font-bold whitespace-nowrap text-ink tabular">
          {formatKsh(quote.total)}
        </dd>
      </div>
    </dl>
  );
}

/** Payment happens outside the site: the store's own instructions, shown as text. */
export function PaymentInstructions({ text }: { text: string | null }) {
  return (
    <div className="flex gap-3 rounded-card border border-line bg-surface-2 p-3 text-sm">
      <Banknote aria-hidden className="mt-0.5 size-5 shrink-0 text-ink-2" />
      <div>
        <p className="font-semibold text-ink">How to pay</p>
        <p className="whitespace-pre-line text-ink-2">
          {text ?? 'We will contact you with payment details after you place your order.'}
        </p>
      </div>
    </div>
  );
}

export function ReviewStep({
  quote,
  quoteError,
  onRetryQuote,
  notes,
  onNotes,
  notesError,
  placing,
  placeError,
  onPlace,
  onDelivery,
}: {
  quote: QuoteDto | null;
  quoteError: string | null;
  onRetryQuote: () => void;
  notes: string;
  onNotes: (v: string) => void;
  notesError?: string;
  placing: boolean;
  placeError: string | null;
  onPlace: () => void;
  onDelivery: () => void;
}) {
  const ids = useId();

  if (!quote && quoteError)
    return (
      <div role="alert" className="space-y-3">
        <p className="text-sm text-ink">{quoteError}</p>
        <Button variant="secondary" onClick={onRetryQuote}>
          Try again
        </Button>
      </div>
    );

  if (!quote)
    return (
      <div className="space-y-3">
        <span role="status" className="sr-only">
          Working out your total…
        </span>
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    );

  return (
    <div className="space-y-4">
      <ul className="divide-y divide-line">
        {quote.items.map((item) => (
          <li key={item.productId} className="flex gap-3 py-2.5">
            <div className="relative size-14 shrink-0 overflow-hidden rounded-btn bg-surface-2">
              <ApiImage image={item.image} alt="" sizes="56px" className="object-contain p-1" />
            </div>
            <div className="min-w-0 flex-1 text-sm">
              <p className="line-clamp-2 font-medium text-ink">{item.name}</p>
              <p className="text-ink-2 tabular">
                {item.quantity} × {formatKsh(item.unitPrice)}
              </p>
            </div>
            <p className="shrink-0 text-sm font-semibold text-ink tabular">
              {formatKsh(item.lineTotal)}
            </p>
          </li>
        ))}
      </ul>

      {quote.problems.length > 0 && (
        <div role="alert" className="rounded-card border border-sale/40 bg-sale/10 p-3 text-sm">
          <p className="flex items-center gap-2 font-semibold text-ink">
            <AlertTriangle aria-hidden className="size-4 text-sale" />
            Before you can place your order
          </p>
          <ul className="mt-1 space-y-1">
            {quote.problems.map((p) => (
              <li
                key={`${p.path}:${p.message}`}
                className="flex flex-wrap items-center gap-x-3 text-ink"
              >
                <span>{p.message}</span>
                <ProblemFix problem={p} onDelivery={onDelivery} />
              </li>
            ))}
          </ul>
        </div>
      )}

      <QuoteTotals quote={quote} />
      <PaymentInstructions text={quote.paymentInstructions} />

      <div>
        <label htmlFor={`${ids}-notes`} className="mb-1 block text-sm font-medium text-ink">
          Order notes <span className="font-normal text-ink-2">(optional)</span>
        </label>
        <textarea
          id={`${ids}-notes`}
          name="customerNotes"
          rows={2}
          maxLength={500}
          value={notes}
          onChange={(e) => onNotes(e.target.value)}
          aria-invalid={notesError ? true : undefined}
          aria-describedby={notesError ? `${ids}-notes-err` : undefined}
          placeholder="Anything we should know, e.g. the car it is for"
          className="w-full rounded-btn border border-line bg-surface px-3 py-2 text-[16px] text-ink placeholder:text-ink-3"
        />
        {notesError && (
          <p id={`${ids}-notes-err`} className="mt-1 text-sm font-medium text-sale">
            {notesError}
          </p>
        )}
      </div>

      <div aria-live="polite" role="status">
        {placeError && (
          <p className="rounded-card border border-sale/40 bg-sale/10 p-3 text-sm text-ink">
            {placeError}
          </p>
        )}
      </div>

      {/* Phones: the button stays in reach at the bottom while the review is on screen. */}
      <div className="sticky bottom-0 -mx-4 border-t border-line bg-surface px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:static md:mx-0 md:border-0 md:p-0">
        <Button size="lg" block onClick={onPlace} loading={placing} disabled={!quote.canPlaceOrder}>
          Place order · {formatKsh(quote.total)}
        </Button>
        <p className="mt-2 text-center text-xs text-ink-2">
          No payment is taken on this site. You pay as described above.
        </p>
      </div>
    </div>
  );
}
