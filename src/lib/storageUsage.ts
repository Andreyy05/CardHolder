import type { Card } from '../db';

export const OCR_CACHE_NAME = 'karticky-ocr';

export interface CardsStorageBreakdown {
  cardCount: number;
  cardsDataBytes: number;
  photoCount: number;
  photosBytes: number;
}

export interface StorageUsageReport extends CardsStorageBreakdown {
  ocrBytes: number;
  totalUsageBytes: number;
  quotaBytes?: number;
}

export function formatBytes(bytes: number, lang: 'cs' | 'en' = 'cs'): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;

  const locale = lang === 'en' ? 'en-US' : 'cs-CZ';
  const mb = kb / 1024;
  if (mb < 1024) {
    return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(mb)} MB`;
  }
  const gb = mb / 1024;
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(gb)} GB`;
}

export function calculateCardsBytes(
  cards: Pick<
    Card,
    'name' | 'number' | 'notes' | 'tags' | 'frontImage' | 'backImage' | 'locations'
  >[]
): CardsStorageBreakdown {
  let photosBytes = 0;
  let photoCount = 0;
  let cardsDataBytes = 0;

  for (const card of cards) {
    if (card.frontImage) {
      photosBytes += card.frontImage.size;
      photoCount += 1;
    }
    if (card.backImage) {
      photosBytes += card.backImage.size;
      photoCount += 1;
    }
    const textSize =
      card.name.length +
      card.number.length +
      (card.notes?.length ?? 0) +
      (card.tags?.join(',').length ?? 0) +
      (card.locations?.length ?? 0) * 32 +
      160;
    cardsDataBytes += textSize;
  }

  return {
    cardCount: cards.length,
    cardsDataBytes,
    photoCount,
    photosBytes,
  };
}

export async function getStorageEstimate(): Promise<{ usage?: number; quota?: number }> {
  if (typeof navigator === 'undefined' || !navigator.storage?.estimate) {
    return {};
  }
  try {
    const est = await navigator.storage.estimate();
    return {
      usage: typeof est.usage === 'number' ? est.usage : undefined,
      quota: typeof est.quota === 'number' ? est.quota : undefined,
    };
  } catch {
    return {};
  }
}

export async function measureOcrCacheBytes(): Promise<number> {
  if (typeof caches === 'undefined') return 0;
  try {
    const exists = await caches.has(OCR_CACHE_NAME);
    if (!exists) return 0;
    const cache = await caches.open(OCR_CACHE_NAME);
    const keys = await cache.keys();
    let total = 0;
    for (const req of keys) {
      const resp = await cache.match(req);
      if (!resp) continue;
      const lenHeader = resp.headers.get('content-length');
      const parsedLen = lenHeader ? Number(lenHeader) : NaN;
      if (Number.isFinite(parsedLen) && parsedLen > 0) {
        total += parsedLen;
      } else {
        const blob = await resp.blob();
        total += blob.size;
      }
    }
    return total;
  } catch {
    return 0;
  }
}

export async function clearOcrCache(): Promise<boolean> {
  if (typeof caches === 'undefined') return false;
  try {
    return await caches.delete(OCR_CACHE_NAME);
  } catch {
    return false;
  }
}

export async function collectStorageUsage(
  cards: Pick<
    Card,
    'name' | 'number' | 'notes' | 'tags' | 'frontImage' | 'backImage' | 'locations'
  >[]
): Promise<StorageUsageReport> {
  const breakdown = calculateCardsBytes(cards);
  const [estimate, ocrBytes] = await Promise.all([
    getStorageEstimate(),
    measureOcrCacheBytes(),
  ]);

  const knownMinimum = breakdown.cardsDataBytes + breakdown.photosBytes + ocrBytes;
  const totalUsageBytes =
    estimate.usage !== undefined ? Math.max(estimate.usage, knownMinimum) : knownMinimum;

  return {
    ...breakdown,
    ocrBytes,
    totalUsageBytes,
    quotaBytes: estimate.quota,
  };
}
