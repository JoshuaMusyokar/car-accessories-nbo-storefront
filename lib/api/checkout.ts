import { clientRequest } from './client';
import { withQuery } from './errors';
import type {
  AddressDto,
  AddressSnapshot,
  CheckoutOptionsDto,
  DeliveryMethod,
  OrderDto,
  QuoteDto,
} from './types';
import { readCartToken } from '../cart/token';

/** Checkout uses the same cart as /cart: the guest token, or the customer's session. */
function cartHeaders(extra?: Record<string, string>): Record<string, string> {
  const token = readCartToken();
  return { ...(token ? { 'x-cart-token': token } : {}), ...extra };
}

export async function fetchCheckoutOptions(signal?: AbortSignal): Promise<CheckoutOptionsDto> {
  return (await clientRequest<CheckoutOptionsDto>('/checkout/options', { signal })).data;
}

export interface QuoteInput {
  deliveryMethod: DeliveryMethod;
  addressId?: string;
  deliveryZoneId?: string;
}

/** The order as it would be placed now; `problems` says what blocks it. */
export async function fetchQuote(input: QuoteInput, signal?: AbortSignal): Promise<QuoteDto> {
  const { data } = await clientRequest<QuoteDto>('/checkout/quote', {
    method: 'POST',
    body: input,
    headers: cartHeaders(),
    auth: 'optional',
    signal,
  });
  return data;
}

/** checkout.schema.ts placeOrderBody */
export interface PlaceOrderInput extends QuoteInput {
  address?: AddressSnapshot;
  saveAddress?: boolean;
  contact?: { fullName?: string; email?: string; phone?: string };
  customerNotes?: string | null;
  /** The total the shopper saw; a different total now is a 409 instead of a surprise. */
  expectedTotal?: number;
}

/**
 * Places the order. The same `idempotencyKey` on a retry returns the order already placed (200)
 * rather than a second one, so a dropped connection or a double tap is safe.
 */
export async function placeOrder(
  input: PlaceOrderInput,
  idempotencyKey: string,
): Promise<OrderDto> {
  const { data } = await clientRequest<OrderDto>('/checkout', {
    method: 'POST',
    body: input,
    headers: cartHeaders({ 'Idempotency-Key': idempotencyKey }),
    auth: 'optional',
  });
  return data;
}

/** The signed-in customer's address book, default first. */
export async function fetchAddresses(signal?: AbortSignal): Promise<AddressDto[]> {
  return (await clientRequest<AddressDto[]>('/account/addresses', { auth: 'required', signal }))
    .data;
}

/** One of the signed-in customer's orders. */
export async function fetchMyOrder(orderNumber: string, signal?: AbortSignal): Promise<OrderDto> {
  const { data } = await clientRequest<OrderDto>(`/orders/${encodeURIComponent(orderNumber)}`, {
    auth: 'required',
    signal,
  });
  return data;
}

/** Guests: an order by its number and the phone on it (a wrong pair is a 404). */
export async function trackOrder(orderNumber: string, phone: string): Promise<OrderDto> {
  const { data } = await clientRequest<OrderDto>(
    withQuery('/orders/track', { number: orderNumber, phone }),
  );
  return data;
}
