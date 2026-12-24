import { describe, expect, it } from 'vitest';

import type { PublicSettingsDto } from '@/lib/api/types';
import {
  breadcrumbJsonLd,
  jsonLdString,
  openingHoursSpec,
  parseDays,
  parseTime,
  storeJsonLd,
} from '@/lib/seo';

describe('parseDays', () => {
  it('reads ranges, lists and single days', () => {
    expect(parseDays('Mon–Sat')).toEqual([
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ]);
    expect(parseDays('Sat, Sun')).toEqual(['Saturday', 'Sunday']);
    expect(parseDays('Sunday')).toEqual(['Sunday']);
    expect(parseDays('Mon - Fri & Sun')).toHaveLength(6);
    expect(parseDays('Fri–Mon')).toEqual(['Monday', 'Friday', 'Saturday', 'Sunday']);
  });
  it('refuses what it cannot read for certain', () => {
    expect(parseDays('Public holidays')).toBeNull();
    expect(parseDays('Weekdays')).toBeNull();
    expect(parseDays('')).toBeNull();
  });
});

describe('parseTime', () => {
  it('reads 12- and 24-hour times', () => {
    expect(parseTime('8:30 am')).toBe('08:30');
    expect(parseTime('6pm')).toBe('18:00');
    expect(parseTime('12 pm')).toBe('12:00');
    expect(parseTime('12:15 a.m.')).toBe('00:15');
    expect(parseTime('18:30')).toBe('18:30');
    expect(parseTime('noon')).toBe('12:00');
  });
  it('refuses unclear times', () => {
    expect(parseTime('18')).toBeNull();
    expect(parseTime('13 pm')).toBeNull();
    expect(parseTime('9:75')).toBeNull();
    expect(parseTime('late')).toBeNull();
  });
});

describe('openingHoursSpec', () => {
  it('keeps readable open rows and skips closed or unclear ones', () => {
    expect(
      openingHoursSpec([
        { days: 'Mon–Sat', hours: '8:30 am – 6:30 pm' },
        { days: 'Sun', hours: 'Closed' },
        { days: 'Holidays', hours: '10 am – 2 pm' },
      ]),
    ).toEqual([
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '08:30',
        closes: '18:30',
      },
    ]);
  });
});

const settings: PublicSettingsDto = {
  storeName: 'Shop',
  tagline: null,
  logo: null,
  phone: '254700000001',
  altPhone: null,
  whatsappNumber: null,
  email: 'hello@example.com',
  address: 'Example Plaza',
  city: 'Nairobi',
  mapUrl: null,
  openingHours: [],
  socialLinks: {
    instagram: 'https://instagram.com/example',
    facebook: null,
    tiktok: 'javascript:x',
  },
  currency: 'KES',
  paymentInstructions: null,
  allowGuestCheckout: true,
  pickupEnabled: false,
  pickupAddress: null,
  freeDeliveryThreshold: null,
  highlights: [],
  metaTitle: null,
  metaDescription: null,
};

describe('storeJsonLd', () => {
  it('uses only the settings it is given', () => {
    const ld = storeJsonLd(settings, 'https://shop.example');
    expect(ld).toMatchObject({
      '@type': 'AutoPartsStore',
      name: 'Shop',
      telephone: '+254700000001',
      address: { addressLocality: 'Nairobi', addressCountry: 'KE' },
      sameAs: ['https://instagram.com/example'],
    });
    expect(ld).not.toHaveProperty('openingHoursSpecification');
  });
  it('uses the built-in logo until one is uploaded, then the uploaded one', () => {
    expect(storeJsonLd(settings, 'https://shop.example')).toMatchObject({
      logo: 'https://shop.example/brand/logo.png',
      image: 'https://shop.example/brand/logo.png',
    });
    const uploaded = {
      url: 'https://api.example/uploads/logo.webp',
      mediumUrl: 'https://api.example/uploads/logo-md.webp',
      thumbUrl: 'https://api.example/uploads/logo-sm.webp',
    };
    const ld = storeJsonLd({ ...settings, logo: uploaded }, 'https://shop.example');
    expect(ld).toMatchObject({ logo: uploaded.url, image: uploaded.url });
  });
});

describe('breadcrumbJsonLd', () => {
  it('links every item but the current page', () => {
    const ld = breadcrumbJsonLd(
      [{ name: 'Home', href: '/' }, { name: 'Mats' }],
      'https://s.example',
    );
    expect(ld.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://s.example/' },
      { '@type': 'ListItem', position: 2, name: 'Mats' },
    ]);
  });
  it('is escaped for a script tag', () => {
    expect(jsonLdString(breadcrumbJsonLd([{ name: '</script>' }], ''))).not.toContain('<');
  });
});
