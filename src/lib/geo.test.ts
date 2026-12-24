import { describe, expect, it } from 'vitest';
import type { Card } from '../db';
import {
  MAX_LOCATIONS_PER_CARD,
  distanceMeters,
  findNearbyCards,
  isValidGeoPoint,
  mergeCardLocation,
} from './geo';

// Václavské náměstí (Praha) a body v okolí
const WENCESLAS = { lat: 50.08137, lng: 14.42791 };
const ABOUT_100M_NORTH = { lat: 50.08227, lng: 14.42791 };
const BRNO = { lat: 49.19506, lng: 16.60684 };

function makeCard(overrides: Partial<Card>): Card {
  return {
    id: overrides.id ?? 'id',
    name: 'Obchod',
    number: '123',
    format: 'code128',
    color: '#000000',
    createdAt: 0,
    lastUsedAt: 0,
    favorite: false,
    ...overrides,
  };
}

describe('distanceMeters', () => {
  it('computes short and long distances with reasonable precision', () => {
    expect(distanceMeters(WENCESLAS, WENCESLAS)).toBe(0);
    expect(distanceMeters(WENCESLAS, ABOUT_100M_NORTH)).toBeGreaterThan(95);
    expect(distanceMeters(WENCESLAS, ABOUT_100M_NORTH)).toBeLessThan(105);
    const pragueBrno = distanceMeters(WENCESLAS, BRNO) / 1000;
    expect(pragueBrno).toBeGreaterThan(180);
    expect(pragueBrno).toBeLessThan(190);
  });
});

describe('isValidGeoPoint', () => {
  it('accepts valid coordinates and rejects garbage', () => {
    expect(isValidGeoPoint(WENCESLAS)).toBe(true);
    expect(isValidGeoPoint({ lat: 91, lng: 0 })).toBe(false);
    expect(isValidGeoPoint({ lat: '50', lng: 14 })).toBe(false);
    expect(isValidGeoPoint(null)).toBe(false);
  });
});

describe('mergeCardLocation', () => {
  it('adds a new place and refreshes an existing nearby place instead of duplicating', () => {
    const first = mergeCardLocation(undefined, WENCESLAS, 1000);
    expect(first).toHaveLength(1);

    const samePlace = mergeCardLocation(first, { lat: 50.0814, lng: 14.4279 }, 2000);
    expect(samePlace).toHaveLength(1);
    expect(samePlace[0].savedAt).toBe(2000);

    const otherStore = mergeCardLocation(samePlace, BRNO, 3000);
    expect(otherStore).toHaveLength(2);
    expect(otherStore[0].savedAt).toBe(3000);
  });

  it('keeps only the most recent places up to the limit', () => {
    let list = mergeCardLocation(undefined, { lat: 49, lng: 14 }, 0);
    for (let i = 1; i <= MAX_LOCATIONS_PER_CARD + 3; i++) {
      list = mergeCardLocation(list, { lat: 49 + i * 0.01, lng: 14 }, i);
    }
    expect(list).toHaveLength(MAX_LOCATIONS_PER_CARD);
    expect(list.some((loc) => loc.savedAt === 0)).toBe(false);
  });
});

describe('findNearbyCards', () => {
  it('returns only cards with a remembered place within radius, nearest first', () => {
    const cards = [
      makeCard({ id: 'far', locations: [{ ...BRNO, savedAt: 0 }] }),
      makeCard({ id: 'near100', locations: [{ ...ABOUT_100M_NORTH, savedAt: 0 }] }),
      makeCard({ id: 'here', locations: [{ ...WENCESLAS, savedAt: 0 }] }),
      makeCard({ id: 'none' }),
    ];
    const nearby = findNearbyCards(cards, WENCESLAS);
    expect(nearby.map((n) => n.card.id)).toEqual(['here', 'near100']);
    expect(findNearbyCards(cards, WENCESLAS, 50).map((n) => n.card.id)).toEqual(['here']);
  });
});
