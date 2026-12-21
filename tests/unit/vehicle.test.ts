import { describe, expect, it } from 'vitest';

import { parseSavedCar, savedCarLabel, savedCarQuery } from '@/lib/vehicle';

describe('saved car', () => {
  it('round-trips a valid car', () => {
    const car = parseSavedCar(
      JSON.stringify({
        make: 'toyota',
        makeName: 'Toyota',
        model: 'axio',
        modelName: 'Axio',
        year: 2016,
      }),
    );
    expect(car).toEqual({
      make: 'toyota',
      makeName: 'Toyota',
      model: 'axio',
      modelName: 'Axio',
      year: 2016,
    });
    expect(savedCarLabel(car!)).toBe('Toyota Axio 2016');
    expect(savedCarQuery(car!)).toBe('make=toyota&model=axio&year=2016');
  });

  it('treats tampered or broken storage as no car, and drops bad parts', () => {
    expect(parseSavedCar('not json')).toBeNull();
    expect(parseSavedCar(JSON.stringify({ make: '<script>', makeName: 'x' }))).toBeNull();
    expect(
      parseSavedCar(JSON.stringify({ make: 'toyota', makeName: 'Toyota', model: 'A B', year: 99 })),
    ).toEqual({
      make: 'toyota',
      makeName: 'Toyota',
    });
    expect(parseSavedCar(null)).toBeNull();
  });
});
