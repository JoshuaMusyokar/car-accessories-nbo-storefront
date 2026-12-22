import { clientRequest } from './client';
import type { CartDto } from './types';
import { readCartToken, writeCartToken } from '../cart/token';

/** Every cart call sends the guest token (if any) and keeps whatever token comes back. */
async function cartCall(
  path: string,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  body?: unknown,
): Promise<CartDto> {
  const token = readCartToken();
  const { data } = await clientRequest<CartDto>(path, {
    method,
    body,
    headers: token ? { 'x-cart-token': token } : undefined,
    // Signed in: the Bearer token makes it the customer's cart; a guest token sent with it is
    // merged into that cart and comes back null (dropped below).
    auth: 'optional',
  });
  writeCartToken(data.cartToken);
  return data;
}

export const fetchCart = () => cartCall('/cart', 'GET');

/** Adds to any quantity already in the cart. 409 CONFLICT when stock is not enough. */
export const addToCart = (productId: string, quantity: number) =>
  cartCall('/cart/items', 'POST', { productId, quantity });

const item = (productId: string) => `/cart/items/${encodeURIComponent(productId)}`;

/** Lowering is always allowed; raising is checked against stock (409). */
export const setQuantity = (productId: string, quantity: number) =>
  cartCall(item(productId), 'PATCH', { quantity });

export const removeItem = (productId: string) => cartCall(item(productId), 'DELETE');

/** 400 with the reason when the code does not apply to this cart now. */
export const applyCoupon = (code: string) => cartCall('/cart/coupon', 'POST', { code });

export const removeCoupon = () => cartCall('/cart/coupon', 'DELETE');
