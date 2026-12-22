import { describe, expect, it } from 'vitest';

import type { FitmentDto, ProductDetailDto, ZoneDto } from '@/lib/api/types';
import { checkFit, deliveryDays, headlineZone, productJsonLd, yearRange } from '@/lib/product';
import { jsonLdString } from '@/lib/seo';

const f = (
  make: string,
  model: string | null,
  yearFrom: number | null,
  yearTo: number | null,
): FitmentDto => ({
  make: { name: make, slug: make.toLowerCase() },
  model: model ? { name: model, slug: model.toLowerCase() } : null,
  yearFrom,
  yearTo,
  notes: null,
});

describe('checkFit (mirrors the backend filter)', () => {
  const product = {
    isUniversal: false,
    fitments: [
      f('Toyota', 'Axio', 2012, 2018),
      f('Toyota', 'Fielder', null, null),
      f('Nissan', null, 2015, null),
    ],
  };

  it('universal fits everything', () => {
    expect(checkFit({ isUniversal: true, fitments: [] }, { make: 'bmw' })).toEqual({
      kind: 'universal',
    });
  });
  it('matches make, model and year range', () => {
    expect(checkFit(product, { make: 'toyota', model: 'axio', year: 2016 }).kind).toBe('fits');
    expect(checkFit(product, { make: 'toyota', model: 'axio', year: 2020 }).kind).toBe(
      'not-listed',
    );
    expect(checkFit(product, { make: 'toyota', model: 'fielder', year: 1999 }).kind).toBe('fits');
  });
  it('a make-wide fitment fits every model; open year bounds are open', () => {
    expect(checkFit(product, { make: 'nissan', model: 'note', year: 2030 }).kind).toBe('fits');
    expect(checkFit(product, { make: 'nissan', model: 'note', year: 2014 }).kind).toBe(
      'not-listed',
    );
  });
  it('without a model, model-specific fitments ask which model', () => {
    expect(checkFit(product, { make: 'toyota' })).toEqual({
      kind: 'some-models',
      models: ['Axio', 'Fielder'],
    });
    expect(checkFit(product, { make: 'nissan' }).kind).toBe('fits');
  });
  it('other makes are not listed', () => {
    expect(checkFit(product, { make: 'bmw', model: 'x5' }).kind).toBe('not-listed');
  });
});

describe('wording', () => {
  it('year ranges', () => {
    expect(yearRange(2012, 2018)).toBe('2012–2018');
    expect(yearRange(2015, 2015)).toBe('2015');
    expect(yearRange(2015, null)).toBe('2015 onwards');
    expect(yearRange(null, 2010)).toBe('Up to 2010');
    expect(yearRange(null, null)).toBe('All years');
  });
  it('delivery days', () => {
    expect(deliveryDays(0, 0)).toBe('Same day');
    expect(deliveryDays(0, 1)).toBe('Same or next day');
    expect(deliveryDays(0, 3)).toBe('Within 3 days');
    expect(deliveryDays(1, 1)).toBe('1 day');
    expect(deliveryDays(2, 4)).toBe('2–4 days');
  });
  it('headline zone is the quickest, then the cheapest', () => {
    const z = (name: string, fee: number, max: number) =>
      ({ name, fee, estimatedDaysMin: 0, estimatedDaysMax: max }) as ZoneDto;
    expect(headlineZone([z('Far', 100, 5), z('CBD', 300, 1), z('Near', 200, 1)])?.name).toBe(
      'Near',
    );
    expect(headlineZone([])).toBeNull();
  });
});

describe('Product JSON-LD', () => {
  const p = {
    name: 'Mat </script><script>alert(1)</script>',
    sku: 'SKU-1',
    images: [],
    shortDescription: null,
    description: 'Good',
    brand: { name: 'Anker', slug: 'anker' },
    ratingCount: 2,
    ratingAverage: 4.5,
    price: 1299,
    onSale: true,
    saleEndsAt: '2027-01-31T20:59:59.000Z',
    stockStatus: 'LOW_STOCK',
  } as unknown as ProductDetailDto;

  it('uses the API values and escapes script-breaking text', () => {
    const ld = productJsonLd(p, 'https://x/p/mat', 'KES');
    expect(ld.offers).toMatchObject({
      price: '1299.00',
      priceCurrency: 'KES',
      availability: 'https://schema.org/LimitedAvailability',
      priceValidUntil: '2027-01-31',
    });
    expect(ld.aggregateRating).toMatchObject({ ratingValue: 4.5, reviewCount: 2 });
    const s = jsonLdString(ld);
    expect(s).not.toContain('</script>');
    expect(JSON.parse(s).name).toBe(p.name);
  });
});
