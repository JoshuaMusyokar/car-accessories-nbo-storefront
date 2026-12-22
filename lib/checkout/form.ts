import type { PlaceOrderInput, QuoteInput } from '../api/checkout';
import type { AccountDto, AddressSnapshot, DeliveryMethod, ZoneDto } from '../api/types';

/**
 * Checkout form state and the request built from it. Only presence is checked here, to move the
 * shopper to the next step without a round trip; the API validates everything (phone format,
 * lengths) and its field errors are shown on the same fields.
 */

export type StepId = 'contact' | 'delivery' | 'review';

export interface ContactForm {
  fullName: string;
  email: string;
  phone: string;
}

export type AddressForm = Record<keyof AddressSnapshot, string>;

export interface DeliveryForm {
  method: DeliveryMethod;
  /** A saved address id, or 'new' for one typed here. */
  addressId: string;
  /** The zone picked from the list ('' = none picked). */
  zoneId: string;
  address: AddressForm;
  saveAddress: boolean;
}

export const EMPTY_ADDRESS: AddressForm = {
  recipientName: '',
  phone: '',
  county: '',
  town: '',
  area: '',
  street: '',
  landmark: '',
  notes: '',
};

/** Signed-in customers start with their account details. */
export function initialContact(user: AccountDto | null): ContactForm {
  return {
    fullName: user?.fullName ?? '',
    email: user?.email ?? '',
    phone: user?.phone ?? '',
  };
}

type Errors = Record<string, string>;

export function checkContact(c: ContactForm): Errors {
  const e: Errors = {};
  if (c.fullName.trim().length < 2) e['contact.fullName'] = 'Enter your full name';
  if (!/^\S+@\S+\.\S+$/.test(c.email.trim())) e['contact.email'] = 'Enter a valid email address';
  if (c.phone.replace(/\D/g, '').length < 9) e['contact.phone'] = 'Enter your phone number';
  return e;
}

/** A new address is being typed (rather than a saved one picked). */
export const typingAddress = (d: DeliveryForm) => d.method === 'DELIVERY' && d.addressId === 'new';

export function checkDelivery(d: DeliveryForm, savedZone: ZoneDto | null): Errors {
  const e: Errors = {};
  if (d.method === 'PICKUP') return e;
  if (typingAddress(d)) {
    const a = d.address;
    if (a.recipientName.trim().length < 2) e['address.recipientName'] = 'Enter who will receive it';
    if (a.phone.replace(/\D/g, '').length < 9) e['address.phone'] = 'Enter a phone number';
    if (a.county.trim().length < 2) e['address.county'] = 'Enter the county';
    if (a.town.trim().length < 2) e['address.town'] = 'Enter the town';
    if (!d.zoneId) e.deliveryZoneId = 'Choose your delivery area';
  } else if (!d.zoneId && !savedZone) {
    e.deliveryZoneId = 'Choose your delivery area';
  }
  return e;
}

/** The quote request: a saved address (its zone sets the fee) or the zone picked here. */
export function quoteInput(d: DeliveryForm): QuoteInput {
  if (d.method === 'PICKUP') return { deliveryMethod: 'PICKUP' };
  return {
    deliveryMethod: 'DELIVERY',
    ...(d.addressId !== 'new' ? { addressId: d.addressId } : {}),
    ...(d.zoneId ? { deliveryZoneId: d.zoneId } : {}),
  };
}

const optional = (v: string) => (v.trim() ? v.trim() : null);

export function placeOrderInput(
  contact: ContactForm,
  d: DeliveryForm,
  notes: string,
  expectedTotal: number,
  signedIn: boolean,
): PlaceOrderInput {
  const input: PlaceOrderInput = {
    ...quoteInput(d),
    contact: {
      fullName: contact.fullName.trim(),
      email: contact.email.trim(),
      phone: contact.phone.trim(),
    },
    customerNotes: optional(notes),
    expectedTotal,
  };
  if (typingAddress(d)) {
    const a = d.address;
    input.address = {
      recipientName: a.recipientName.trim(),
      phone: a.phone.trim(),
      county: a.county.trim(),
      town: a.town.trim(),
      area: optional(a.area),
      street: optional(a.street),
      landmark: optional(a.landmark),
      notes: optional(a.notes),
    };
    if (signedIn && d.saveAddress) input.saveAddress = true;
  }
  return input;
}

/** Which step shows the field an API error names, so the shopper is taken back to it. */
export function stepOfField(path: string): StepId {
  if (path.startsWith('contact')) return 'contact';
  if (path.startsWith('address') || path === 'deliveryZoneId' || path === 'deliveryMethod')
    return 'delivery';
  return 'review';
}

/** Fields the checkout form shows, as the API names them. */
export const CHECKOUT_FIELDS = [
  'contact.fullName',
  'contact.email',
  'contact.phone',
  ...Object.keys(EMPTY_ADDRESS).map((k) => `address.${k}`),
  'address',
  'deliveryZoneId',
  'deliveryMethod',
  'customerNotes',
] as const;
