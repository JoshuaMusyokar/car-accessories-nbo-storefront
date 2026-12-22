'use client';
// Client component: the cart, the session and the order attempt all live in the browser. One page
// in three steps that collapse once done; every amount comes from POST /checkout/quote.

import { MessageCircle, ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';

import { useSession } from '@/components/auth/use-session';
import { useCart } from '@/components/cart/cart-provider';
import { buttonClasses } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { fetchAddresses, fetchCheckoutOptions, fetchQuote, placeOrder } from '@/lib/api/checkout';
import { ApiError, errorMessage } from '@/lib/api/errors';
import type { AddressDto, CheckoutOptionsDto, QuoteDto } from '@/lib/api/types';
import { loginHref } from '@/lib/auth/next-path';
import { attemptKey, endAttempt, rememberPlaced } from '@/lib/checkout/attempt';
import {
  CHECKOUT_FIELDS,
  EMPTY_ADDRESS,
  checkContact,
  checkDelivery,
  initialContact,
  placeOrderInput,
  quoteInput,
  stepOfField,
  type ContactForm,
  type DeliveryForm,
  type StepId,
} from '@/lib/checkout/form';
import { focusFirstError, formErrors } from '@/lib/forms';
import { formatKsh, formatPhone, whatsappHref } from '@/lib/format';

import { ContactStep } from './contact-step';
import { DeliveryStep, addressLines } from './delivery-step';
import { OrderSummary } from './order-summary';
import { ReviewStep } from './review-step';
import { Step, type StepState } from './step';

const ORDER: StepId[] = ['contact', 'delivery', 'review'];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Load<T> =
  { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: T };

export function CheckoutView({ whatsappNumber }: { whatsappNumber: string | null }) {
  const router = useRouter();
  const session = useSession();
  const cartState = useCart();
  const user = session.status === 'signed-in' ? session.user : null;
  const signedIn = user !== null;

  const [options, setOptions] = useState<Load<CheckoutOptionsDto>>({ status: 'loading' });
  const [optionsAttempt, setOptionsAttempt] = useState(0);
  const [addresses, setAddresses] = useState<AddressDto[] | null>(null);
  const [ready, setReady] = useState(false);

  const [step, setStep] = useState<StepId>('contact');
  const [contact, setContact] = useState<ContactForm>(initialContact(null));
  const [delivery, setDelivery] = useState<DeliveryForm>({
    method: 'DELIVERY',
    addressId: 'new',
    zoneId: '',
    address: EMPTY_ADDRESS,
    saveAddress: true,
  });
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [quote, setQuote] = useState<QuoteDto | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [quoteAttempt, setQuoteAttempt] = useState(0);
  const [placing, setPlacing] = useState(false);
  const [placeError, setPlaceError] = useState<string | null>(null);
  /** Set once an order is placed, so the emptied cart does not flash "Your cart is empty". */
  const placed = useRef(false);
  const moved = useRef(false);

  // What the checkout needs up front: zones, pickup, guest rules and payment text.
  useEffect(() => {
    const ctrl = new AbortController();
    setOptions({ status: 'loading' });
    fetchCheckoutOptions(ctrl.signal)
      .then((data) => setOptions({ status: 'ready', data }))
      .catch((err: unknown) => {
        if (!ctrl.signal.aborted) setOptions({ status: 'error', message: errorMessage(err) });
      });
    return () => ctrl.abort();
  }, [optionsAttempt]);

  // Signed-in customers: their saved addresses. A failure just means typing one.
  useEffect(() => {
    if (session.status === 'unknown') return;
    if (session.status === 'signed-out') {
      setAddresses([]);
      return;
    }
    const ctrl = new AbortController();
    fetchAddresses(ctrl.signal)
      .then(setAddresses)
      .catch(() => {
        if (!ctrl.signal.aborted) setAddresses([]);
      });
    return () => ctrl.abort();
  }, [session.status]);

  // Once the session and addresses are known: prefill, and skip a contact step that is complete.
  useEffect(() => {
    if (ready || session.status === 'unknown' || addresses === null) return;
    const c = initialContact(user);
    setContact(c);
    const preferred = addresses.find((a) => a.isDefault) ?? addresses[0];
    setDelivery((d) => ({
      ...d,
      addressId: preferred?.id ?? 'new',
      address: { ...d.address, recipientName: c.fullName, phone: c.phone },
    }));
    if (user && Object.keys(checkContact(c)).length === 0) setStep('delivery');
    setReady(true);
  }, [ready, session.status, addresses, user]);

  // Move focus to the step that just opened (not on first load).
  useEffect(() => {
    if (!moved.current) return;
    document.getElementById(`${step}-title`)?.focus();
  }, [step]);

  const goTo = useCallback((next: StepId) => {
    moved.current = true;
    setStep(next);
  }, []);

  // The quote: re-asked whenever the delivery choice or the cart changes while reviewing.
  const quoteKey = JSON.stringify(quoteInput(delivery));
  const cartVersion = `${cartState.cart?.itemCount ?? 0}:${cartState.cart?.total ?? 0}`;
  useEffect(() => {
    if (step !== 'review') return;
    const ctrl = new AbortController();
    setQuoteError(null);
    fetchQuote(JSON.parse(quoteKey) as ReturnType<typeof quoteInput>, ctrl.signal)
      .then(setQuote)
      .catch((err: unknown) => {
        if (ctrl.signal.aborted) return;
        setQuote(null);
        setQuoteError(errorMessage(err));
      });
    return () => ctrl.abort();
  }, [step, quoteKey, cartVersion, quoteAttempt]);

  const continueContact = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = checkContact(contact);
    setErrors(found);
    if (Object.keys(found).length) {
      focusFirstError(e.currentTarget, found);
      return;
    }
    // A new address starts with the contact's name and phone; both stay editable.
    setDelivery((d) => ({
      ...d,
      address: {
        ...d.address,
        recipientName: d.address.recipientName || contact.fullName.trim(),
        phone: d.address.phone || contact.phone.trim(),
      },
    }));
    goTo('delivery');
  };

  const savedAddress = addresses?.find((a) => a.id === delivery.addressId) ?? null;

  const continueDelivery = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = checkDelivery(delivery, savedAddress?.deliveryZone ?? null);
    setErrors(found);
    if (Object.keys(found).length) {
      focusFirstError(e.currentTarget, found);
      return;
    }
    setPlaceError(null);
    goTo('review');
  };

  const place = async () => {
    if (!quote || placing) return;
    setPlacing(true);
    setPlaceError(null);
    const key = attemptKey();
    const input = placeOrderInput(contact, delivery, notes, quote.total, signedIn);
    try {
      let order;
      try {
        order = await placeOrder(input, key);
      } catch (err) {
        // The connection dropped: the order may or may not exist. The same key makes the retry
        // return that order if it does, and place it once if it does not.
        if (!(err instanceof ApiError && err.code === 'NETWORK_ERROR')) throw err;
        await sleep(1500);
        order = await placeOrder(input, key);
      }
      placed.current = true;
      endAttempt();
      rememberPlaced(order);
      cartState.reload();
      router.replace(`/order-received/${encodeURIComponent(order.orderNumber)}`);
    } catch (err) {
      setPlacing(false);
      if (!(err instanceof ApiError)) {
        setPlaceError(errorMessage(err));
        return;
      }
      if (err.code === 'NETWORK_ERROR') {
        setPlaceError(
          'We could not reach the shop. Check your connection and tap “Place order” again: your order will not be placed twice.',
        );
      } else if (err.status === 409) {
        // Nothing was placed (stock, price, coupon or total changed). Show the new quote.
        endAttempt();
        setPlaceError(err.message);
        setQuoteAttempt((n) => n + 1);
        cartState.reload();
      } else if (err.status === 400 && err.details.length) {
        const fe = formErrors(err, CHECKOUT_FIELDS);
        setErrors(fe.fields);
        const first = Object.keys(fe.fields)[0];
        const target = first ? stepOfField(first) : 'review';
        if (target !== 'review') goTo(target);
        setPlaceError(fe.form);
      } else {
        setPlaceError(errorMessage(err));
      }
    }
  };

  // ── States ──────────────────────────────────────────────────────────────────

  const heading = <h1 className="mb-4 text-3xl">Checkout</h1>;
  const cart = cartState.cart;
  const waiting =
    !ready ||
    options.status === 'loading' ||
    cartState.status === 'idle' ||
    (cartState.status === 'loading' && !cart);

  if (options.status === 'error')
    return (
      <>
        {heading}
        <div role="alert" className="rounded-card border border-line bg-surface p-5">
          <p className="text-ink">{options.message}</p>
          <button
            type="button"
            onClick={() => setOptionsAttempt((n) => n + 1)}
            className={buttonClasses({ variant: 'secondary', className: 'mt-3' })}
          >
            Try again
          </button>
        </div>
      </>
    );

  if (waiting || placed.current)
    return (
      <>
        {heading}
        <span role="status" className="sr-only">
          {placed.current ? 'Opening your order…' : 'Loading checkout…'}
        </span>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-3">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
          <Skeleton className="hidden h-64 w-full lg:block" />
        </div>
      </>
    );

  if (cartState.status === 'error' && !cart)
    return (
      <>
        {heading}
        <div role="alert" className="rounded-card border border-line bg-surface p-5">
          <p className="text-ink">{cartState.error ?? 'Your cart could not be loaded.'}</p>
          <button
            type="button"
            onClick={cartState.reload}
            className={buttonClasses({ variant: 'secondary', className: 'mt-3' })}
          >
            Try again
          </button>
        </div>
      </>
    );

  if (!cart || cart.items.length === 0)
    return (
      <>
        {heading}
        <div className="rounded-card border border-line bg-surface p-8 text-center">
          <ShoppingCart aria-hidden className="mx-auto size-9 text-ink-3" />
          <p className="mt-2 text-lg font-semibold text-ink">Your cart is empty</p>
          <Link href="/shop" className={buttonClasses({ className: 'mt-4' })}>
            Browse accessories
          </Link>
        </div>
      </>
    );

  const opts = options.data;
  if (!signedIn && !opts.allowGuestCheckout)
    return (
      <>
        {heading}
        <div className="max-w-lg rounded-card border border-line bg-surface p-5">
          <p className="text-lg font-semibold text-ink">Sign in to check out</p>
          <p className="mt-1 text-sm text-ink-2">
            You need an account to place an order. Your cart will be kept.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={loginHref('/checkout')} className={buttonClasses({})}>
              Sign in
            </Link>
            <Link
              href={`/register?next=${encodeURIComponent('/checkout')}`}
              className={buttonClasses({ variant: 'secondary' })}
            >
              Create an account
            </Link>
          </div>
        </div>
      </>
    );

  const stateOf = (id: StepId): StepState => {
    const here = ORDER.indexOf(step);
    const at = ORDER.indexOf(id);
    return at < here ? 'done' : at === here ? 'current' : 'upcoming';
  };

  const deliverySummary =
    delivery.method === 'PICKUP' ? (
      <p>Pick up at the shop{opts.pickupAddress ? `: ${opts.pickupAddress}` : ''}</p>
    ) : savedAddress ? (
      <p>
        {savedAddress.recipientName}, {addressLines(savedAddress)}
      </p>
    ) : (
      <p>
        {delivery.address.recipientName}, {addressLines(delivery.address)}
        {opts.zones.find((z) => z.id === delivery.zoneId) &&
          ` · ${opts.zones.find((z) => z.id === delivery.zoneId)!.name}`}
      </p>
    );

  const help = whatsappNumber ? (
    <a
      href={whatsappHref(whatsappNumber, 'Hi, I need help with my order on the website.')}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink underline underline-offset-4"
    >
      <MessageCircle aria-hidden className="size-4" />
      Need help? Chat with us on WhatsApp
      <span className="sr-only"> (opens WhatsApp)</span>
    </a>
  ) : null;

  return (
    <>
      {heading}
      {/* Phones: the order at a glance, open on demand. */}
      <details className="mb-4 rounded-card border border-line bg-surface lg:hidden">
        <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-3 px-4 text-sm font-semibold">
          <span>Order summary ({cart.itemCount})</span>
          <span className="tabular">{formatKsh(quote?.total ?? cart.total)}</span>
        </summary>
        <div className="border-t border-line px-4 pb-4">
          <OrderSummary cart={cart} quote={quote} />
        </div>
      </details>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-10">
        <div className="space-y-3">
          <Step
            id="contact"
            number={1}
            title="Your details"
            state={stateOf('contact')}
            onChange={() => goTo('contact')}
            summary={
              <p>
                {contact.fullName} · {formatPhone(contact.phone)} · {contact.email}
              </p>
            }
          >
            <ContactStep
              value={contact}
              onChange={setContact}
              errors={errors}
              signedIn={signedIn}
              onContinue={continueContact}
            />
          </Step>
          <Step
            id="delivery"
            number={2}
            title="Delivery"
            state={stateOf('delivery')}
            onChange={() => goTo('delivery')}
            summary={deliverySummary}
          >
            <DeliveryStep
              value={delivery}
              onChange={setDelivery}
              options={opts}
              addresses={addresses ?? []}
              signedIn={signedIn}
              errors={errors}
              onContinue={continueDelivery}
            />
          </Step>
          <Step id="review" number={3} title="Review and place order" state={stateOf('review')}>
            <ReviewStep
              quote={quote}
              quoteError={quoteError}
              onRetryQuote={() => setQuoteAttempt((n) => n + 1)}
              notes={notes}
              onNotes={setNotes}
              notesError={errors.customerNotes}
              placing={placing}
              placeError={placeError}
              onPlace={() => void place()}
              onDelivery={() => goTo('delivery')}
            />
          </Step>
          {help}
        </div>
        <aside
          aria-label="Order summary"
          className="hidden rounded-card border border-line bg-surface p-4 lg:sticky lg:top-[calc(var(--header-h,116px)+1rem)] lg:block"
        >
          <h2 className="mb-2 text-xl">Order summary</h2>
          <OrderSummary cart={cart} quote={quote} />
        </aside>
      </div>
    </>
  );
}
