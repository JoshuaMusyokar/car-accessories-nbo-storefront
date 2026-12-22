import type { DeliveryStatus, OrderStatus, PaymentStatus } from './api/types';

/** Display words for the API's statuses (no logic: the API decides the status). */

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: 'Received',
  CONFIRMED: 'Confirmed',
  PROCESSING: 'Being prepared',
  READY_FOR_DISPATCH: 'Ready to go',
  SHIPPED: 'On its way',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded',
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  UNPAID: 'Not paid yet',
  PAID: 'Paid',
  REFUNDED: 'Refunded',
};

export const DELIVERY_STATUS_LABEL: Record<DeliveryStatus, string> = {
  PENDING: 'Not scheduled yet',
  SCHEDULED: 'Scheduled',
  DISPATCHED: 'Dispatched',
  IN_TRANSIT: 'On the way',
  DELIVERED: 'Delivered',
  FAILED: 'Delivery attempt failed',
  RETURNED: 'Returned',
};

/** Matches the backend's order numbers loosely (e.g. CAN-2612-00042); the API has the last word. */
export const ORDER_NUMBER = /^[A-Za-z0-9-]{4,40}$/;
