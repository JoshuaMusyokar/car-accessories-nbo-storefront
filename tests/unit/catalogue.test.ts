import { describe, expect, it } from 'vitest';

import {
  cleared,
  filterCount,
  heading,
  href,
  pageItems,
  parseParams,
  toApiQuery,
  toSearch,
} from '@/lib/catalogue';

describe('parseParams', () => {
  it('reads every filter', () => {
    const p = parseParams({
      q: '  dash   cam ',
      category: 'car-electronics',
      brand: 'anker,baseus,anker',
      make: 'toyota',
      model: 'axio',
      year: '2016',
      minPrice: '500',
      maxPrice: '3000',
      onSale: 'true',
      inStock: '1',
      sort: 'price_asc',
      page: '3',
    });
    expect(p).toMatchObject({
      q: 'dash cam',
      category: 'car-electronics',
      brand: ['anker', 'baseus'],
      make: 'toyota',
      model: 'axio',
      year: 2016,
      minPrice: 500,
      maxPrice: 3000,
      onSale: true,
      inStock: true,
      featured: false,
      sort: 'price_asc',
      page: 3,
    });
  });

  it('drops what the API would reject', () => {
    const p = parseParams({
      category: 'Bad Slug!',
      brand: ',,<x>,ok-brand',
      model: 'axio', // no make
      year: '2016',
      minPrice: '-5',
      sort: 'cheapest',
      page: '0',
    });
    expect(p).toMatchObject({ brand: ['ok-brand'], page: 1 });
    expect(p.category).toBeUndefined();
    expect(p.model).toBeUndefined();
    expect(p.year).toBeUndefined();
    expect(p.minPrice).toBeUndefined();
    expect(p.sort).toBeUndefined();
  });

  it('swaps an inverted price range and ignores relevance without a search', () => {
    const p = parseParams({ minPrice: '5000', maxPrice: '1000', sort: 'relevance' });
    expect([p.minPrice, p.maxPrice]).toEqual([1000, 5000]);
    expect(p.sort).toBeUndefined();
  });

  it('takes the first of repeated values', () => {
    expect(parseParams({ q: ['a', 'b'] }).q).toBe('a');
  });
});

describe('URLs', () => {
  const p = parseParams({ category: 'mats', brand: 'a,b', make: 'toyota', page: '4' });

  it('builds a stable query string with readable commas', () => {
    expect(toSearch(p)).toBe('?category=mats&brand=a,b&make=toyota&page=4');
    expect(toSearch(parseParams({}))).toBe('');
  });

  it('resets to page 1 on any filter change and clears model/year with the make', () => {
    const withModel = parseParams({ make: 'toyota', model: 'axio', year: '2016', page: '2' });
    expect(href('/shop', withModel, { make: undefined })).toBe('/shop');
    expect(href('/shop', p, { onSale: true })).toBe(
      '/shop?category=mats&brand=a,b&make=toyota&onSale=true',
    );
    expect(href('/shop', p, { page: 5 })).toContain('page=5');
  });

  it('omits locked params (landing pages carry them in the path)', () => {
    expect(href('/c/mats', p, {}, ['category'])).toBe('/c/mats?brand=a,b&make=toyota');
  });

  it('adds the page size for the API', () => {
    expect(toApiQuery(p)).toMatchObject({ brand: 'a,b', page: 4, limit: 24 });
  });
});

describe('filterCount', () => {
  it('counts filters but not search, sort or locked ones', () => {
    const p = parseParams({
      q: 'x',
      category: 'c',
      brand: 'a,b',
      minPrice: '1',
      maxPrice: '9',
      onSale: 'true',
      sort: 'newest',
    });
    expect(filterCount(p)).toBe(5);
    expect(filterCount(p, ['category'])).toBe(4);
  });
});

describe('pageItems', () => {
  it('lists all pages when few', () => {
    expect(pageItems(2, 5)).toEqual([1, 2, 3, 4, 5]);
  });
  it('adds ellipses around the current page', () => {
    expect(pageItems(6, 12)).toEqual([1, '…', 5, 6, 7, '…', 12]);
    expect(pageItems(1, 12)).toEqual([1, 2, 3, 4, '…', 12]);
    expect(pageItems(12, 12)).toEqual([1, '…', 9, 10, 11, 12]);
  });
});

describe('heading', () => {
  it('describes the state in words', () => {
    expect(heading(parseParams({}))).toBe('All products');
    expect(heading(parseParams({ q: 'mats' }))).toBe('Results for “mats”');
    expect(heading(parseParams({ category: 'floor-mats' }), { category: 'Floor Mats' })).toBe(
      'Floor Mats',
    );
    expect(heading(parseParams({ brand: 'anker' }), { brands: { anker: 'Anker' } })).toBe('Anker');
    expect(heading(parseParams({ onSale: 'true' }))).toBe('Deals');
    expect(
      heading(parseParams({ make: 'toyota', model: 'axio', year: '2016' }), {
        make: 'Toyota',
        model: 'Axio',
      }),
    ).toBe('Accessories for Toyota Axio 2016');
  });
});

describe('cleared', () => {
  it('drops filters but keeps search, sort and locked params', () => {
    const p = parseParams({
      q: 'mat',
      sort: 'newest',
      category: 'mats',
      brand: 'a',
      onSale: 'true',
      make: 'toyota',
    });
    expect(toSearch(cleared(p, ['category']))).toBe('?q=mat&category=mats&sort=newest');
  });
});

describe('buildChips', async () => {
  const { buildChips } = await import('@/components/catalogue/active-chips');
  it('gives one chip per filter, none for locked params', () => {
    const p = parseParams({
      category: 'mats',
      brand: 'anker',
      make: 'toyota',
      model: 'axio',
      year: '2016',
      maxPrice: '3000',
      onSale: 'true',
    });
    const chips = buildChips(
      '/shop',
      p,
      { category: 'Floor Mats', make: 'Toyota', model: 'Axio' },
      [],
    );
    expect(chips.map((c) => c.label)).toEqual([
      'Floor Mats',
      'anker',
      'Toyota Axio 2016',
      'Up to KSh 3,000',
      'On sale',
    ]);
    expect(chips[2]!.href).toBe('/shop?category=mats&brand=anker&maxPrice=3000&onSale=true');
  });
  it('splits model and year when the make is fixed by the page', () => {
    const p = parseParams({ make: 'toyota', model: 'axio', year: '2016' });
    const chips = buildChips('/cars/toyota', p, { model: 'Axio' }, ['make']);
    expect(chips.map((c) => [c.label, c.href])).toEqual([
      ['Axio', '/cars/toyota?year=2016'],
      ['2016', '/cars/toyota?model=axio'],
    ]);
  });
});
