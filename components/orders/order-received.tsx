'use client';
// Client component: the order just placed is in memory; otherwise a signed-in customer's order
// is fetched with their session, and a guest confirms it with the phone number on the order.

import { CheckCircle2, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';

import { useSession } from '@/components/auth/use-session';
import { Button, buttonClasses } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchMyOrder, trackOrder } from '@/lib/api/checkout';
import { errorMessage, isNotFound } from '@/lib/api/errors';
import type { OrderDto } from '@/lib/api/types';
import { takePlaced } from '@/lib/checkout/attempt';
import { whatsappHref } from '@/lib/format';

import { OrderDetails } from './order-details';

type View =
  | { kind: 'loading' }
  | { kind: 'order'; order: OrderDto; fresh: boolean }
  | { kind: 'ask-phone'; notInAccount: boolean }
  | { kind: 'error'; message: string };

function PhoneCheck({
  orderNumber,
  notInAccount,
  onFound,
}: {
  orderNumber: string;
  notInAccount: boolean;
  onFound: (o: OrderDto) => void;
}) {
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (phone.replace(/\D/g, '').length < 9) {
      setError('Enter the phone number you used for the order');
      return;
    }
    setBusy(true);
    setError(undefined);
    try {
      onFound(await trackOrder(orderNumber, phone.trim()));
    } catch (err) {
      setError(
        isNotFound(err)
          ? 'We could not find an order with this number and phone number.'
          : errorMessage(err),
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <form
      onSubmit={submit}
      noValidate
      className="max-w-md space-y-3 rounded-card border border-line bg-surface p-4"
    >
      <p className="text-sm text-ink-2">
        {notInAccount
          ? 'This order is not in your account. If you placed it as a guest, enter the phone number you used.'
          : 'To see this order, enter the phone number you used when ordering.'}
      </p>
      <Field
        name="phone"
        label="Phone number"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        required
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        error={error}
      />
      <Button type="submit" loading={busy}>
        Show my order
      </Button>
    </form>
  );
}

export function OrderReceived({
  orderNumber,
  whatsappNumber,
}: {
  orderNumber: string;
  whatsappNumber: string | null;
}) {
  const session = useSession();
  const [view, setView] = useState<View>(() => {
    const placed = takePlaced(orderNumber);
    return placed ? { kind: 'order', order: placed, fresh: true } : { kind: 'loading' };
  });

  useEffect(() => {
    if (view.kind !== 'loading' || session.status === 'unknown') return;
    if (session.status === 'signed-out') {
      setView({ kind: 'ask-phone', notInAccount: false });
      return;
    }
    const ctrl = new AbortController();
    fetchMyOrder(orderNumber, ctrl.signal)
      .then((order) => setView({ kind: 'order', order, fresh: false }))
      .catch((err: unknown) => {
        if (ctrl.signal.aborted) return;
        setView(
          isNotFound(err)
            ? { kind: 'ask-phone', notInAccount: true }
            : { kind: 'error', message: errorMessage(err) },
        );
      });
    return () => ctrl.abort();
  }, [view.kind, session.status, orderNumber]);

  const share = whatsappNumber
    ? whatsappHref(whatsappNumber, `Hi, I have just placed order ${orderNumber} on your website.`)
    : null;

  return (
    <div className="mx-auto max-w-3xl">
      {view.kind === 'order' && view.fresh ? (
        <div className="mb-5 flex gap-3">
          <CheckCircle2 aria-hidden className="mt-1 size-8 shrink-0 text-success" />
          <div>
            <h1 className="text-3xl">Thank you, your order is placed</h1>
            <p className="mt-1 text-ink-2">
              We have emailed a confirmation to{' '}
              <span className="[overflow-wrap:anywhere]">{view.order.customer.email}</span>. We will
              call you to confirm.
            </p>
          </div>
        </div>
      ) : (
        <h1 className="mb-4 text-3xl">Your order</h1>
      )}

      <div className="mb-5 rounded-card border border-line bg-surface-2 p-4">
        <p className="text-sm text-ink-2">Order number</p>
        <p className="font-mono text-2xl font-bold tracking-wide text-ink">{orderNumber}</p>
        <p className="mt-1 text-sm text-ink-2">
          Keep this number. You can track the order with it and your phone number.
        </p>
        {share && (
          <a
            href={share}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses({ variant: 'whatsapp', className: 'mt-3' })}
          >
            <MessageCircle aria-hidden className="size-5" />
            Send my order number on WhatsApp
            <span className="sr-only"> (opens WhatsApp)</span>
          </a>
        )}
      </div>

      {view.kind === 'loading' && (
        <div className="space-y-3">
          <span role="status" className="sr-only">
            Loading your order…
          </span>
          <Skeleton className="h-8 w-60" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      )}
      {view.kind === 'ask-phone' && (
        <PhoneCheck
          orderNumber={orderNumber}
          notInAccount={view.notInAccount}
          onFound={(order) => setView({ kind: 'order', order, fresh: false })}
        />
      )}
      {view.kind === 'error' && (
        <div role="alert" className="rounded-card border border-line bg-surface p-5">
          <p className="text-ink">{view.message}</p>
          <Button variant="secondary" className="mt-3" onClick={() => setView({ kind: 'loading' })}>
            Try again
          </Button>
        </div>
      )}
      {view.kind === 'order' && <OrderDetails order={view.order} />}

      <div className="mt-6 flex flex-wrap gap-x-6">
        {view.kind === 'order' && session.status === 'signed-in' ? (
          <Link
            href={`/account/orders/${encodeURIComponent(orderNumber)}`}
            className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4"
          >
            See it in My orders
          </Link>
        ) : (
          <Link
            href={`/track-order?number=${encodeURIComponent(orderNumber)}`}
            className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4"
          >
            Track this order later
          </Link>
        )}
        <Link
          href="/shop"
          className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4"
        >
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
