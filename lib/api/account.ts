import { clientRequest } from './client';
import type { AccountDto, ProductReviewsDto, WishlistItemDto } from './types';

/** Signed-in shopper calls, straight to the API with the in-memory Bearer token. */
const auth = 'required' as const;

export const fetchMe = async () => (await clientRequest<AccountDto>('/auth/me', { auth })).data;

export const resendVerification = async () =>
  (
    await clientRequest<{ alreadyVerified: boolean }>('/auth/verify-email/resend', {
      method: 'POST',
      auth,
    })
  ).data;

/** No session needed: the emailed token is the proof. */
export const verifyEmail = async (token: string) =>
  (await clientRequest<AccountDto>('/auth/verify-email', { method: 'POST', body: { token } })).data;

export const forgotPassword = async (email: string) =>
  (await clientRequest<unknown>('/auth/forgot-password', { method: 'POST', body: { email } })).data;

export const resetPassword = async (token: string, password: string) =>
  (
    await clientRequest<unknown>('/auth/reset-password', {
      method: 'POST',
      body: { token, password },
    })
  ).data;

export const fetchWishlist = async () =>
  (await clientRequest<WishlistItemDto[]>('/wishlist', { auth })).data;

export const fetchWishlistIds = async () =>
  (await clientRequest<string[]>('/wishlist/ids', { auth })).data;

/** Both return the saved ids after the change. */
export const saveToWishlist = async (productId: string) =>
  (
    await clientRequest<string[]>(`/wishlist/${encodeURIComponent(productId)}`, {
      method: 'PUT',
      auth,
    })
  ).data;

export const removeFromWishlist = async (productId: string) =>
  (
    await clientRequest<string[]>(`/wishlist/${encodeURIComponent(productId)}`, {
      method: 'DELETE',
      auth,
    })
  ).data;

export interface NewReview {
  productId: string;
  rating: number;
  title?: string | null;
  comment?: string | null;
}

/** 201 with the review (pending moderation); 409 when the shopper already reviewed it. */
export const createReview = async (review: NewReview) =>
  (
    await clientRequest<ProductReviewsDto['items'][number] & { status: string }>('/reviews', {
      method: 'POST',
      body: review,
      auth,
    })
  ).data;
