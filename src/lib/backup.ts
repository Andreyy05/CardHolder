import { createCardId, setMetaValue, type BarcodeFormat, type Card, type CardLocation } from '../db';
import { VALID_FORMAT_SET } from './barcode';
import { MAX_LOCATIONS_PER_CARD, isValidGeoPoint } from './geo';
import { blobToDataUrl, dataUrlToBlob } from './image';

export const BACKUP_VERSION = 2;
export const BACKUP_REMINDER_DAYS = 30;
export const LAST_BACKUP_STORAGE_KEY = 'karticky_last_backup_at';
export const EVER_BACKED_UP_STORAGE_KEY = 'karticky_ever_backed_up';

export interface SerializedCard extends Omit<Card, 'frontImage' | 'backImage'> {
  frontImageDataUrl?: string;
  backImageDataUrl?: string;
}

export interface BackupPayload {
  app: 'Karticky';
  version: number;
  exportedAt: string;
  cards: SerializedCard[];
}

export type BackupParseErrorCode = 'invalid_json' | 'invalid_structure' | 'no_valid_cards';

export type BackupParseResult =
  | { ok: true; cards: Card[]; exportedAt?: string; skippedCount: number }
  | { ok: false, errorCode: BackupParseErrorCode };

export function serializeBackup(cards: Card[], now = new Date()): string {
  const cleanCards: SerializedCard[] = cards.map(({ frontImage: _f, backImage: _b, ...rest }) => rest);
  const payload: BackupPayload = {
    app: 'Karticky',
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    cards: cleanCards,
  };
  return JSON.stringify(payload, null, 2);
}

export async function serializeBackupWithImages(cards: Card[], now = new Date()): Promise<string> {
  const serializedCards: SerializedCard[] = await Promise.all(
    cards.map(async ({ frontImage, backImage, ...rest }) => {
      const entry: SerializedCard = { ...rest };
      if (frontImage) {
        try {
          entry.frontImageDataUrl = await blobToDataUrl(frontImage);
        } catch {}
      }
      if (backImage) {
        try {
          entry.backImageDataUrl = await blobToDataUrl(backImage);
        } catch {}
      }
      return entry;
    })
  );

  const payload: BackupPayload = {
    app: 'Karticky',
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    cards: serializedCards,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseBackupJson(rawText: string): BackupParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, errorCode: 'invalid_json' };
  }

  let rawCards: unknown;
  let exportedAt: string | undefined;

  if (Array.isArray(parsed)) {
    rawCards = parsed;
  } else if (parsed && typeof parsed === 'object' && Array.isArray((parsed as BackupPayload).cards)) {
    rawCards = (parsed as BackupPayload).cards;
    if (typeof (parsed as BackupPayload).exportedAt === 'string') {
      exportedAt = (parsed as BackupPayload).exportedAt;
    }
  } else {
    return { ok: false, errorCode: 'invalid_structure' };
  }

  const validCards: Card[] = [];
  let skippedCount = 0;
  const now = Date.now();

  for (const item of rawCards as unknown[]) {
    if (!item || typeof item !== 'object') {
      skippedCount += 1;
      continue;
    }
    const rec = item as Record<string, unknown>;
    const name = typeof rec.name === 'string' ? rec.name.trim() : '';
    const number = typeof rec.number === 'string' ? rec.number.trim() : '';
    const format =
      typeof rec.format === 'string' && VALID_FORMAT_SET.has(rec.format as BarcodeFormat)
        ? (rec.format as BarcodeFormat)
        : null;

    if (!name || !format) {
      skippedCount += 1;
      continue;
    }
    if (format !== 'none' && !number) {
      skippedCount += 1;
      continue;
    }

    const color =
      typeof rec.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(rec.color)
        ? rec.color
        : '#1d4ed8';

    const tags = Array.isArray(rec.tags)
      ? Array.from(
          new Set(
            rec.tags
              .filter((t): t is string => typeof t === 'string')
              .map((t) => t.trim())
              .filter(Boolean)
          )
        )
      : undefined;

    const frontImage =
      typeof rec.frontImageDataUrl === 'string' ? dataUrlToBlob(rec.frontImageDataUrl) : undefined;
    const backImage =
      typeof rec.backImageDataUrl === 'string' ? dataUrlToBlob(rec.backImageDataUrl) : undefined;

    const locations: CardLocation[] | undefined = Array.isArray(rec.locations)
      ? rec.locations
          .filter(isValidGeoPoint)
          .map((loc) => {
            const savedAt = (loc as unknown as Record<string, unknown>).savedAt;
            return {
              lat: loc.lat,
              lng: loc.lng,
              savedAt: typeof savedAt === 'number' && Number.isFinite(savedAt) ? savedAt : now,
            };
          })
          .slice(0, MAX_LOCATIONS_PER_CARD)
      : undefined;

    validCards.push({
      id: typeof rec.id === 'string' && rec.id.trim() ? rec.id.trim() : createCardId(),
      name,
      number,
      format,
      color,
      notes: typeof rec.notes === 'string' && rec.notes.trim() ? rec.notes.trim() : undefined,
      tags: tags && tags.length > 0 ? tags : undefined,
      frontImage,
      backImage,
      usageCount:
        typeof rec.usageCount === 'number' && Number.isFinite(rec.usageCount) && rec.usageCount >= 0
          ? Math.floor(rec.usageCount)
          : undefined,
      locations: locations && locations.length > 0 ? locations : undefined,
      createdAt:
        typeof rec.createdAt === 'number' && Number.isFinite(rec.createdAt) ? rec.createdAt : now,
      lastUsedAt:
        typeof rec.lastUsedAt === 'number' && Number.isFinite(rec.lastUsedAt) ? rec.lastUsedAt : now,
      favorite: Boolean(rec.favorite),
    });
  }

  if (validCards.length === 0) {
    return { ok: false, errorCode: 'no_valid_cards' };
  }

  return { ok: true, cards: validCards, exportedAt, skippedCount };
}

export interface BackupReminderState {
  kind: 'ok' | 'overdue' | 'never_backed_up' | 'restore_prompt';
  daysSinceBackup: number | null;
}

export function evaluateBackupStatus(
  cardCount: number,
  lastBackupAt: number | null,
  hasEverBackedUp: boolean,
  nowMs = Date.now()
): BackupReminderState {
  if (cardCount === 0) {
    if (hasEverBackedUp || lastBackupAt !== null) {
      return { kind: 'restore_prompt', daysSinceBackup: null };
    }
    return { kind: 'ok', daysSinceBackup: null };
  }

  if (lastBackupAt === null) {
    return { kind: 'never_backed_up', daysSinceBackup: null };
  }

  const diffDays = Math.floor((nowMs - lastBackupAt) / (1000 * 60 * 60 * 24));
  if (diffDays >= BACKUP_REMINDER_DAYS) {
    return { kind: 'overdue', daysSinceBackup: diffDays };
  }

  return { kind: 'ok', daysSinceBackup: Math.max(0, diffDays) };
}

export function readBackupMetaFromLocalStorage(): {
  lastBackupAt: number | null;
  hasEverBackedUp: boolean;
} {
  try {
    const rawTs = localStorage.getItem(LAST_BACKUP_STORAGE_KEY);
    const parsedTs = rawTs ? Number(rawTs) : NaN;
    const lastBackupAt = Number.isFinite(parsedTs) && parsedTs > 0 ? parsedTs : null;
    const hasEverBackedUp =
      localStorage.getItem(EVER_BACKED_UP_STORAGE_KEY) === '1' || lastBackupAt !== null;
    return { lastBackupAt, hasEverBackedUp };
  } catch {
    return { lastBackupAt: null, hasEverBackedUp: false };
  }
}

export async function recordBackupCompleted(timestampMs = Date.now()): Promise<void> {
  try {
    localStorage.setItem(LAST_BACKUP_STORAGE_KEY, String(timestampMs));
    localStorage.setItem(EVER_BACKED_UP_STORAGE_KEY, '1');
  } catch {}
  try {
    await setMetaValue(LAST_BACKUP_STORAGE_KEY, String(timestampMs));
    await setMetaValue(EVER_BACKED_UP_STORAGE_KEY, '1');
  } catch {}
}

export async function exportBackupFile(
  cards: Card[],
  shareTitle = 'Kartičky – záloha'
): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const now = new Date();
  const datePart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const fileName = `karticky-zaloha-${datePart}.json`;
  const json = await serializeBackupWithImages(cards, now);
  const blob = new Blob([json], { type: 'application/json' });

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const file = new File([blob], fileName, { type: 'application/json' });
      if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: shareTitle,
        });
        await recordBackupCompleted(now.getTime());
        return 'shared';
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return 'cancelled';
      }
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);

  await recordBackupCompleted(now.getTime());
  return 'downloaded';
}
