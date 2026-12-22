import { describe, expect, it } from 'vitest';

import { cn } from '@/lib/cn';
import {
  formatDate,
  storeAddress,
  formatDateTime,
  formatKsh,
  formatPhone,
  plural,
  telHref,
  whatsappHref,
} from '@/lib/format';

describe('formatKsh', () => {
  it('drops decimals for whole amounts', () => {
    expect(formatKsh(4999)).toBe('KSh 4,999');
    expect(formatKsh(0)).toBe('KSh 0');
    expect(formatKsh(1250000)).toBe('KSh 1,250,000');
  });
  it('keeps two decimals when there are cents', () => {
    expect(formatKsh(4999.5)).toBe('KSh 4,999.50');
    expect(formatKsh(0.05)).toBe('KSh 0.05');
  });
  it('shows a leading minus for negatives', () => {
    expect(formatKsh(-200)).toBe('-KSh 200');
  });
});

describe('dates in Nairobi time', () => {
  it('shifts UTC to EAT (+3)', () => {
    expect(formatDate('2026-10-15T22:30:00Z')).toBe('16 Oct 2026');
    expect(formatDateTime('2026-10-16T11:30:00Z')).toBe('16 Oct 2026, 14:30');
  });
});

describe('phone helpers', () => {
  it('formats Kenyan international numbers', () => {
    expect(formatPhone('254712345678')).toBe('+254 712 345 678');
    expect(formatPhone('+254 712 345 678')).toBe('+254 712 345 678');
  });
  it('leaves other numbers alone', () => {
    expect(formatPhone('0712 345')).toBe('0712 345');
  });
  it('builds tel and WhatsApp links', () => {
    expect(telHref('254712345678')).toBe('tel:+254712345678');
    expect(whatsappHref('+254 712 345 678', 'Hi & hello')).toBe(
      'https://wa.me/254712345678?text=Hi%20%26%20hello',
    );
    expect(whatsappHref('254712345678')).toBe('https://wa.me/254712345678');
  });
});

describe('small helpers', () => {
  it('pluralises', () => {
    expect(plural(1, 'item')).toBe('1 item');
    expect(plural(3, 'item')).toBe('3 items');
  });
  it('joins class names', () => {
    expect(cn('a', false, null, undefined, 'b')).toBe('a b');
  });
});

describe('storeAddress', () => {
  it('does not repeat the city', () => {
    expect(storeAddress({ address: 'Lois Plaza, Nairobi', city: 'Nairobi' })).toBe(
      'Lois Plaza, Nairobi',
    );
    expect(storeAddress({ address: 'Lois Plaza', city: 'Nairobi' })).toBe('Lois Plaza, Nairobi');
    expect(storeAddress({ address: null, city: 'Nairobi' })).toBe('Nairobi');
    expect(storeAddress({ address: null, city: null })).toBe('');
  });
});
