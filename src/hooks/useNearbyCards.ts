import { useCallback, useEffect, useMemo, useState } from 'react';
import { rememberCardLocation, type Card } from '../db';
import {
  MAX_ACCURACY_TO_REMEMBER_METERS,
  findNearbyCards,
  getCurrentPosition,
  mergeCardLocation,
  type GeoPoint,
} from '../lib/geo';

const LOCATION_ENABLED_KEY = 'karticky_location_enabled';

export type LocationStatus = 'off' | 'locating' | 'ready' | 'denied' | 'unavailable';

function readEnabled(): boolean {
  try {
    return localStorage.getItem(LOCATION_ENABLED_KEY) === '1';
  } catch {
    return false;
  }
}

function writeEnabled(value: boolean) {
  try {
    localStorage.setItem(LOCATION_ENABLED_KEY, value ? '1' : '0');
  } catch {}
}

function toPoint(pos: GeolocationPosition): GeoPoint {
  return { lat: pos.coords.latitude, lng: pos.coords.longitude };
}

function isPermissionDenied(err: unknown): boolean {
  return Boolean(err && typeof err === 'object' && (err as GeolocationPositionError).code === 1);
}

/**
 * Doporučování kartiček podle polohy. Vše probíhá lokálně:
 * poloha se zjišťuje jen při otevřené aplikaci a ukládá se pouze ke kartám v IndexedDB.
 */
export function useNearbyCards(cards: Card[] | undefined) {
  const [enabled, setEnabledState] = useState(() => readEnabled());
  const [status, setStatus] = useState<LocationStatus>(() => (readEnabled() ? 'locating' : 'off'));
  const [position, setPosition] = useState<GeoPoint | null>(null);

  const refresh = useCallback(async () => {
    setStatus((prev) => (prev === 'ready' ? prev : 'locating'));
    try {
      const pos = await getCurrentPosition();
      setPosition(toPoint(pos));
      setStatus('ready');
    } catch (err) {
      setStatus(isPermissionDenied(err) ? 'denied' : 'unavailable');
    }
  }, []);

  // Při otevření aplikace a při každém návratu do ní zjistit aktuální polohu.
  useEffect(() => {
    if (!enabled) return;
    void refresh();
    const onVisible = () => {
      if (document.visibilityState === 'visible') void refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [enabled, refresh]);

  const setEnabled = useCallback(async (next: boolean): Promise<LocationStatus> => {
    if (!next) {
      writeEnabled(false);
      setEnabledState(false);
      setPosition(null);
      setStatus('off');
      return 'off';
    }
    // Zapnutí vyvolá systémový dotaz na povolení polohy.
    setStatus('locating');
    try {
      const pos = await getCurrentPosition();
      writeEnabled(true);
      setEnabledState(true);
      setPosition(toPoint(pos));
      setStatus('ready');
      return 'ready';
    } catch (err) {
      const nextStatus: LocationStatus = isPermissionDenied(err) ? 'denied' : 'unavailable';
      if (nextStatus === 'unavailable') {
        // Oprávnění máme, jen se teď nepodařilo zaměřit – funkci necháme zapnutou.
        writeEnabled(true);
        setEnabledState(true);
      }
      setStatus(nextStatus);
      return nextStatus;
    }
  }, []);

  /** Zapamatuje si prodejnu, kde uživatel kartu právě otevřel nebo přidal. */
  const rememberCardHere = useCallback(
    async (cardId: string, force = false): Promise<'saved' | 'denied' | 'unavailable'> => {
      if (!force && !enabled) return 'unavailable';
      try {
        const pos = await getCurrentPosition({ maximumAge: force ? 0 : 30_000 });
        const point = toPoint(pos);
        setPosition(point);
        if (force && !enabled) {
          writeEnabled(true);
          setEnabledState(true);
          setStatus('ready');
        }
        if (!force && pos.coords.accuracy > MAX_ACCURACY_TO_REMEMBER_METERS) {
          return 'unavailable';
        }
        await rememberCardLocation(cardId, (existing) => mergeCardLocation(existing, point));
        return 'saved';
      } catch (err) {
        if (force && isPermissionDenied(err)) {
          setStatus('denied');
          return 'denied';
        }
        return 'unavailable';
      }
    },
    [enabled]
  );

  const nearbyCards = useMemo(
    () => (enabled && position && cards ? findNearbyCards(cards, position) : []),
    [enabled, position, cards]
  );

  const savedPlacesCount = useMemo(
    () => (cards ?? []).reduce((sum, card) => sum + (card.locations?.length ?? 0), 0),
    [cards]
  );

  return { enabled, status, setEnabled, rememberCardHere, nearbyCards, savedPlacesCount };
}
