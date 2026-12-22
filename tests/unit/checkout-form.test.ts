import { describe, expect, it } from 'vitest';

import type { ZoneDto } from '@/lib/api/types';
import {
  EMPTY_ADDRESS,
  checkContact,
  checkDelivery,
  initialContact,
  placeOrderInput,
  quoteInput,
  stepOfField,
  type DeliveryForm,
} from '@/lib/checkout/form';

const zone = { id: 'z1' } as ZoneDto;
const typed: DeliveryForm = {
  method: 'DELIVERY',
  addressId: 'new',
  zoneId: 'z1',
  address: {
    ...EMPTY_ADDRESS,
    recipientName: ' Test Person ',
    phone: '0700 000 000',
    county: 'Nairobi',
    town: 'Nairobi',
    landmark: '  ',
  },
  saveAddress: true,
};
const contact = { fullName: ' Test Person ', email: 'test@example.com ', phone: '0700000000' };

describe('initialContact', () => {
  it('prefills from the account and handles guests and a missing phone', () => {
    expect(initialContact(null)).toEqual({ fullName: '', email: '', phone: '' });
    const user = { fullName: 'A B', email: 'a@b.co', phone: null } as never;
    expect(initialContact(user)).toEqual({ fullName: 'A B', email: 'a@b.co', phone: '' });
  });
});

describe('checkContact', () => {
  it('names every missing field by its API path', () => {
    expect(Object.keys(checkContact({ fullName: 'A', email: 'x', phone: '07' }))).toEqual([
      'contact.fullName',
      'contact.email',
      'contact.phone',
    ]);
    expect(checkContact(contact)).toEqual({});
  });
});

describe('checkDelivery', () => {
  it('needs the address fields and an area for a typed address', () => {
    const e = checkDelivery({ ...typed, zoneId: '', address: EMPTY_ADDRESS }, null);
    expect(Object.keys(e).sort()).toEqual(
      [
        'address.county',
        'address.phone',
        'address.recipientName',
        'address.town',
        'deliveryZoneId',
      ].sort(),
    );
    expect(checkDelivery(typed, null)).toEqual({});
  });

  it('accepts a saved address with a zone, and asks for one when it has none', () => {
    const saved = { ...typed, addressId: 'a1', zoneId: '' };
    expect(checkDelivery(saved, zone)).toEqual({});
    expect(checkDelivery(saved, null)).toHaveProperty('deliveryZoneId');
  });

  it('needs nothing for pickup', () => {
    expect(checkDelivery({ ...typed, method: 'PICKUP', address: EMPTY_ADDRESS }, null)).toEqual({});
  });
});

describe('quoteInput', () => {
  it('sends a saved address, a picked zone, or pickup alone', () => {
    expect(quoteInput({ ...typed, method: 'PICKUP' })).toEqual({ deliveryMethod: 'PICKUP' });
    expect(quoteInput(typed)).toEqual({ deliveryMethod: 'DELIVERY', deliveryZoneId: 'z1' });
    expect(quoteInput({ ...typed, addressId: 'a1', zoneId: '' })).toEqual({
      deliveryMethod: 'DELIVERY',
      addressId: 'a1',
    });
  });
});

describe('placeOrderInput', () => {
  it('trims, turns blanks into null and carries the expected total', () => {
    const input = placeOrderInput(contact, typed, '  ', 1234.5, false);
    expect(input).toMatchObject({
      deliveryMethod: 'DELIVERY',
      deliveryZoneId: 'z1',
      contact: { fullName: 'Test Person', email: 'test@example.com', phone: '0700000000' },
      customerNotes: null,
      expectedTotal: 1234.5,
      address: { recipientName: 'Test Person', landmark: null, area: null },
    });
    expect(input).not.toHaveProperty('saveAddress');
  });

  it('only asks to save the address for signed-in customers who typed one', () => {
    expect(placeOrderInput(contact, typed, '', 1, true).saveAddress).toBe(true);
    const saved = placeOrderInput(contact, { ...typed, addressId: 'a1' }, '', 1, true);
    expect(saved).not.toHaveProperty('address');
    expect(saved).not.toHaveProperty('saveAddress');
    const pickup = placeOrderInput(contact, { ...typed, method: 'PICKUP' }, '', 1, true);
    expect(pickup).toEqual(expect.not.objectContaining({ address: expect.anything() }));
  });
});

describe('stepOfField', () => {
  it('sends the shopper back to the step that shows the field', () => {
    expect(stepOfField('contact.email')).toBe('contact');
    expect(stepOfField('address.town')).toBe('delivery');
    expect(stepOfField('deliveryZoneId')).toBe('delivery');
    expect(stepOfField('customerNotes')).toBe('review');
  });
});
