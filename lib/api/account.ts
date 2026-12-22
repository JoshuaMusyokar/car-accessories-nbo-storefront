import { clientRequest } from './client';
import type {
  AccountDto,
  AddressDto,
  MyReviewDto,
  NotificationDto,
  OrderDto,
  OrderStatus,
  OrderSummaryDto,
  PageMeta,
  ProductReviewsDto,
  WishlistItemDto,
} from './types';
import { withQuery } from './errors';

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

// ─── Profile and password ────────────────────────────────────────────────────

export interface ProfileChange {
  fullName?: string;
  phone?: string;
  email?: string;
  /** Required when the email changes. */
  currentPassword?: string;
}

/** A new email is unconfirmed until its link is opened. */
export const updateProfile = async (body: ProfileChange) =>
  (await clientRequest<AccountDto>('/auth/me', { method: 'PATCH', body, auth })).data;

/** Signs out every other device; this one stays signed in. */
export const changePassword = async (currentPassword: string, newPassword: string) =>
  (
    await clientRequest<{ changed: true }>('/auth/me/password', {
      method: 'PATCH',
      body: { currentPassword, newPassword },
      auth,
    })
  ).data;

// ─── Orders ──────────────────────────────────────────────────────────────────

export const ORDERS_PAGE_SIZE = 10;

export async function fetchMyOrders(
  page: number,
  status?: OrderStatus,
  signal?: AbortSignal,
): Promise<{ items: OrderSummaryDto[]; meta: PageMeta }> {
  const { data, meta } = await clientRequest<OrderSummaryDto[]>(
    withQuery('/orders', { page, limit: ORDERS_PAGE_SIZE, status }),
    { auth, signal },
  );
  return { items: data, meta: meta! };
}

/** 409 when the order can no longer be cancelled (paid, or already on its way). */
export const cancelOrder = async (orderNumber: string, reason: string | null) =>
  (
    await clientRequest<OrderDto>(`/orders/${encodeURIComponent(orderNumber)}/cancel`, {
      method: 'POST',
      body: reason ? { reason } : {},
      auth,
    })
  ).data;

// ─── Addresses ───────────────────────────────────────────────────────────────

export interface AddressInput {
  label?: string | null;
  recipientName: string;
  phone: string;
  county: string;
  town: string;
  area?: string | null;
  street?: string | null;
  landmark?: string | null;
  notes?: string | null;
  /** Null: matched from county and town by the API. */
  deliveryZoneId?: string | null;
  isDefault?: boolean;
}

const address = (id: string) => `/account/addresses/${encodeURIComponent(id)}`;

export const createAddress = async (body: AddressInput) =>
  (await clientRequest<AddressDto>('/account/addresses', { method: 'POST', body, auth })).data;

export const updateAddress = async (id: string, body: Partial<AddressInput>) =>
  (await clientRequest<AddressDto>(address(id), { method: 'PATCH', body, auth })).data;

export const deleteAddress = async (id: string) =>
  (await clientRequest<unknown>(address(id), { method: 'DELETE', auth })).data;

// ─── My reviews ──────────────────────────────────────────────────────────────

export const fetchMyReviews = async (signal?: AbortSignal) =>
  (await clientRequest<MyReviewDto[]>('/reviews/mine', { auth, signal })).data;

export interface ReviewChange {
  rating?: number;
  title?: string | null;
  comment?: string | null;
}

/** The edited review goes back to moderation (status PENDING). */
export const updateReview = async (id: string, body: ReviewChange) =>
  (
    await clientRequest<MyReviewDto>(`/reviews/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body,
      auth,
    })
  ).data;

export const deleteReview = async (id: string) =>
  (
    await clientRequest<unknown>(`/reviews/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      auth,
    })
  ).data;

// ─── Notifications ───────────────────────────────────────────────────────────

export const NOTIFICATIONS_PAGE_SIZE = 20;

export async function fetchNotifications(
  page: number,
  signal?: AbortSignal,
): Promise<{ items: NotificationDto[]; meta: PageMeta & { unread: number } }> {
  const { data, meta } = await clientRequest<NotificationDto[]>(
    withQuery('/notifications', { page, limit: NOTIFICATIONS_PAGE_SIZE }),
    { auth, signal },
  );
  return { items: data, meta: meta as PageMeta & { unread: number } };
}

export const fetchUnreadCount = async (signal?: AbortSignal) =>
  (await clientRequest<{ unread: number }>('/notifications/unread-count', { auth, signal })).data;

export const markNotificationRead = async (id: string) =>
  (
    await clientRequest<NotificationDto>(`/notifications/${encodeURIComponent(id)}/read`, {
      method: 'PATCH',
      auth,
    })
  ).data;

export const markAllNotificationsRead = async () =>
  (await clientRequest<{ updated: number }>('/notifications/read-all', { method: 'PATCH', auth }))
    .data;

export const deleteNotification = async (id: string) =>
  (
    await clientRequest<unknown>(`/notifications/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      auth,
    })
  ).data;

export const clearReadNotifications = async () =>
  (await clientRequest<{ deleted: number }>('/notifications/read', { method: 'DELETE', auth }))
    .data;
