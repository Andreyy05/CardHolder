import type { Card, CardLocation } from '../db';

/** Do jaké vzdálenosti (m) se karta doporučí jako „poblíž“. */
export const NEARBY_RADIUS_METERS = 150;
/** Nová poloha bližší než tato vzdálenost k už uloženému místu se neukládá znovu (stejná prodejna). */
export const SAME_PLACE_RADIUS_METERS = 75;
/** Polohy s horší přesností se neukládají, aby se nezapamatovalo špatné místo. */
export const MAX_ACCURACY_TO_REMEMBER_METERS = 100;
/** Maximální počet zapamatovaných prodejen na jednu kartu. */
export const MAX_LOCATIONS_PER_CARD = 12;

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface NearbyCard {
  card: Card;
  distance: number;
}

const EARTH_RADIUS_METERS = 6_371_000;

/** Vzdálenost dvou bodů na Zemi v metrech (haversinův vzorec). */
export function distanceMeters(a: GeoPoint, b: GeoPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function isValidGeoPoint(value: unknown): value is GeoPoint {
  if (!value || typeof value !== 'object') return false;
  const { lat, lng } = value as Record<string, unknown>;
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180
  );
}

/**
 * Přidá novou polohu k uloženým místům karty. Pokud už je karta zapamatovaná
 * u stejné prodejny, jen obnoví čas. Nejstarší místa se při překročení limitu zahodí.
 */
export function mergeCardLocation(
  existing: CardLocation[] | undefined,
  point: GeoPoint,
  now = Date.now()
): CardLocation[] {
  const list = existing ? [...existing] : [];
  const sameIndex = list.findIndex(
    (loc) => distanceMeters(loc, point) <= SAME_PLACE_RADIUS_METERS
  );

  if (sameIndex >= 0) {
    list[sameIndex] = { ...list[sameIndex], savedAt: now };
  } else {
    list.push({ lat: roundCoord(point.lat), lng: roundCoord(point.lng), savedAt: now });
  }

  return list.sort((a, b) => b.savedAt - a.savedAt).slice(0, MAX_LOCATIONS_PER_CARD);
}

/** ~1 m přesnost stačí; zbytečně přesné souřadnice neukládáme. */
function roundCoord(value: number): number {
  return Math.round(value * 100_000) / 100_000;
}

/** Vrátí karty, které mají zapamatované místo v okolí, seřazené od nejbližší. */
export function findNearbyCards(
  cards: Card[],
  position: GeoPoint,
  radius = NEARBY_RADIUS_METERS
): NearbyCard[] {
  const result: NearbyCard[] = [];
  for (const card of cards) {
    if (!card.locations?.length) continue;
    let best = Infinity;
    for (const loc of card.locations) {
      best = Math.min(best, distanceMeters(position, loc));
    }
    if (best <= radius) result.push({ card, distance: best });
  }
  return result.sort((a, b) => a.distance - b.distance || b.card.lastUsedAt - a.card.lastUsedAt);
}

/** Jednorázové zjištění polohy jako Promise. */
export function getCurrentPosition(options?: PositionOptions): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('unsupported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10_000,
      maximumAge: 60_000,
      ...options,
    });
  });
}
