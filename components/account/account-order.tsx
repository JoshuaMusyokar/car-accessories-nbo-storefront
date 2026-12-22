'use client';
// Client component: one of the customer's orders, fetched with their session, and cancelling it.

import { ArrowLeft, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { useId, useState } from 'react';

import { OrderDetails } from '@/components/orders/order-details';
import { OrderTimeline } from '@/components/orders/order-status';
import { Button, buttonClasses } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { FormAlert } from '@/components/ui/field';
import { cancelOrder } from '@/lib/api/account';
import { fetchMyOrder } from '@/lib/api/checkout';
import { errorMessage, isNotFound } from '@/lib/api/errors';
import { whatsappHref } from '@/lib/format';

import { EmptyState, ListSkeleton, LoadError } from './load-states';
import { useLoad } from './use-load';

export function AccountOrder({
  orderNumber,
  whatsappNumber,
}: {
  orderNumber: string;
  whatsappNumber: string | null;
}) {
  const ids = useId();
  const { state, reload, setData } = useLoad((s) => fetchMyOrder(orderNumber, s), [orderNumber]);
  const [asking, setAsking] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  const back = (
    <Link
      href="/account/orders"
      className="mb-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-ink"
    >
      <ArrowLeft aria-hidden className="size-4" />
      My orders
    </Link>
  );

  const heading = (
    <h1 className="mb-4 text-3xl">
      Order <span className="font-mono">{orderNumber}</span>
    </h1>
  );

  if (state.status === 'loading')
    return (
      <>
        {back}
        {heading}
        <ListSkeleton label="Loading your order…" rows={3} height="h-32" />
      </>
    );
  if (state.status === 'error')
    return (
      <>
        {back}
        {heading}
        {isNotFound(state.error) ? (
          <EmptyState
            title="We could not find this order in your account"
            text="If you ordered as a guest, track it with your phone number."
            action={
              <Link
                href={`/track-order?number=${encodeURIComponent(orderNumber)}`}
                className={buttonClasses({})}
              >
                Track an order
              </Link>
            }
          />
        ) : (
          <LoadError message={state.message} onRetry={reload} />
        )}
      </>
    );

  const order = state.data;

  const confirmCancel = async () => {
    setBusy(true);
    try {
      const next = await cancelOrder(orderNumber, reason.trim() || null);
      setData(() => next);
      setMessage({ ok: true, text: 'Your order is cancelled.' });
      setAsking(false);
    } catch (err) {
      setAsking(false);
      setMessage({ ok: false, text: errorMessage(err) });
      reload();
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {back}
      {heading}
      <div className="mb-4">
        <FormAlert tone={message?.ok ? 'success' : 'error'} message={message?.text ?? null} />
      </div>
      <div className="space-y-5">
        <OrderDetails order={order} />
        <OrderTimeline entries={order.timeline} />

        <div className="flex flex-wrap gap-2">
          {whatsappNumber && (
            <a
              href={whatsappHref(
                whatsappNumber,
                `Hi, I have a question about my order ${orderNumber}.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses({ variant: 'whatsapp' })}
            >
              <MessageCircle aria-hidden className="size-5" />
              Ask about this order
              <span className="sr-only"> (opens WhatsApp)</span>
            </a>
          )}
          {order.canCancel && (
            <Button variant="secondary" onClick={() => setAsking(true)}>
              Cancel order
            </Button>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={asking}
        title={`Cancel order ${orderNumber}?`}
        confirmLabel="Cancel order"
        cancelLabel="Keep order"
        busy={busy}
        onConfirm={() => void confirmCancel()}
        onCancel={() => setAsking(false)}
      >
        <p>The items go back on sale and any coupon you used can be used again.</p>
        <label htmlFor={`${ids}-reason`} className="mt-3 mb-1 block font-medium text-ink">
          Why are you cancelling? <span className="font-normal text-ink-2">(optional)</span>
        </label>
        <textarea
          id={`${ids}-reason`}
          rows={2}
          maxLength={300}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full rounded-btn border border-line bg-surface px-3 py-2 text-[16px] text-ink"
        />
      </ConfirmDialog>
    </>
  );
}
