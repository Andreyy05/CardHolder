import Dexie, { type Table } from 'dexie';

export type BarcodeFormat =
  | 'ean13'
  | 'ean8'
  | 'upca'
  | 'code128'
  | 'code39'
  | 'qrcode'
  | 'pdf417'
  | 'datamatrix'
  | 'aztec'
  | 'none';

export interface CardLocation {
  lat: number;
  lng: number;
  /** Kdy byla karta naposledy použita na tomto místě (ms). */
  savedAt: number;
}

export interface Card {
  id: string;
  name: string;
  number: string;
  format: BarcodeFormat;
  color: string;
  notes?: string;
  tags?: string[];
  frontImage?: Blob;
  backImage?: Blob;
  usageCount?: number;
  /** Zapamatované prodejny, kde byla karta otevřena (jen v zařízení). */
  locations?: CardLocation[];
  createdAt: number;
  lastUsedAt: number;
  favorite: boolean;
}

export interface AppMeta {
  key: string;
  value: string;
}

class KartickyDB extends Dexie {
  cards!: Table<Card, string>;
  meta!: Table<AppMeta, string>;

  constructor() {
    super('KartickyDB');
    this.version(1).stores({
      cards: 'id, name, lastUsedAt, createdAt, favorite',
      meta: 'key',
    });
    this.version(2).stores({
      cards: 'id, name, lastUsedAt, createdAt, favorite, *tags',
      meta: 'key',
    });
    this.version(3).stores({
      cards: 'id, name, lastUsedAt, createdAt, favorite, usageCount, *tags',
      meta: 'key',
    });
  }
}

export const db = new KartickyDB();

export type PersistStatus = 'granted' | 'denied' | 'unsupported';

export async function requestPersistentStorage(): Promise<PersistStatus> {
  if (typeof navigator === 'undefined' || !navigator.storage?.persist) {
    return 'unsupported';
  }
  try {
    const alreadyPersisted = await navigator.storage.persisted?.();
    if (alreadyPersisted) return 'granted';
    const granted = await navigator.storage.persist();
    return granted ? 'granted' : 'denied';
  } catch {
    return 'unsupported';
  }
}

export async function checkPersistentStorage(): Promise<PersistStatus> {
  if (typeof navigator === 'undefined' || !navigator.storage?.persisted) {
    return 'unsupported';
  }
  try {
    const persisted = await navigator.storage.persisted();
    return persisted ? 'granted' : 'denied';
  } catch {
    return 'unsupported';
  }
}

export function createCardId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `card-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export interface NewCardInput {
  name: string;
  number: string;
  format: BarcodeFormat;
  color: string;
  notes?: string;
  tags?: string[];
  frontImage?: Blob;
  backImage?: Blob;
  favorite?: boolean;
}

function normalizeTags(tags?: string[]): string[] | undefined {
  if (!tags || tags.length === 0) return undefined;
  const unique = Array.from(
    new Set(tags.map((t) => t.trim()).filter(Boolean))
  );
  return unique.length > 0 ? unique : undefined;
}

export async function addCard(input: NewCardInput): Promise<Card> {
  const now = Date.now();
  const card: Card = {
    id: createCardId(),
    name: input.name.trim(),
    number: input.number.trim(),
    format: input.format,
    color: input.color,
    notes: input.notes?.trim() || undefined,
    tags: normalizeTags(input.tags),
    frontImage: input.frontImage,
    backImage: input.backImage,
    usageCount: 0,
    createdAt: now,
    lastUsedAt: now,
    favorite: Boolean(input.favorite),
  };
  await db.cards.add(card);
  return card;
}

export async function updateCard(
  id: string,
  changes: Partial<Omit<Card, 'id' | 'createdAt'>>
): Promise<void> {
  const next: Partial<Omit<Card, 'id' | 'createdAt'>> = { ...changes };
  if (changes.name !== undefined) next.name = changes.name.trim();
  if (changes.number !== undefined) next.number = changes.number.trim();
  if (changes.notes !== undefined) next.notes = changes.notes.trim() || undefined;
  if ('tags' in changes) next.tags = normalizeTags(changes.tags);
  await db.cards.update(id, next);
}

export async function deleteCard(id: string): Promise<void> {
  await db.cards.delete(id);
}

export async function toggleFavorite(id: string): Promise<void> {
  const card = await db.cards.get(id);
  if (!card) return;
  await db.cards.update(id, { favorite: !card.favorite });
}

export async function markCardUsed(id: string): Promise<void> {
  const card = await db.cards.get(id);
  if (!card) return;
  await db.cards.update(id, {
    lastUsedAt: Date.now(),
    usageCount: (card.usageCount ?? 0) + 1,
  });
}

export async function getAllCards(): Promise<Card[]> {
  return db.cards.toArray();
}

/** Uloží polohu prodejny ke kartě (sloučí s už zapamatovanými místy). */
export async function rememberCardLocation(
  id: string,
  merge: (existing: CardLocation[] | undefined) => CardLocation[]
): Promise<void> {
  await db.transaction('rw', db.cards, async () => {
    const card = await db.cards.get(id);
    if (!card) return;
    await db.cards.update(id, { locations: merge(card.locations) });
  });
}

/** Smaže všechna zapamatovaná místa u jedné konkrétní karty. */
export async function clearCardLocations(id: string): Promise<void> {
  await db.cards.update(id, { locations: undefined });
}

/** Smaže všechna zapamatovaná místa u všech karet. */
export async function clearAllCardLocations(): Promise<void> {
  await db.transaction('rw', db.cards, async () => {
    await db.cards.toCollection().modify((card) => {
      delete card.locations;
    });
  });
}

export async function importCardsToDb(
  cards: Card[],
  mode: 'merge' | 'replace'
): Promise<number> {
  return db.transaction('rw', db.cards, async () => {
    if (mode === 'replace') {
      await db.cards.clear();
      await db.cards.bulkPut(cards);
      return cards.length;
    }

    const existing = await db.cards.toArray();
    const existingKeys = new Set(
      existing.map((c) => `${c.format}:${c.number.toLowerCase()}:${c.name.toLowerCase()}`)
    );
    const toAdd: Card[] = [];
    for (const card of cards) {
      const key = `${card.format}:${card.number.toLowerCase()}:${card.name.toLowerCase()}`;
      if (!existingKeys.has(key)) {
        toAdd.push({
          ...card,
          id: existing.some((e) => e.id === card.id) ? createCardId() : card.id,
        });
        existingKeys.add(key);
      }
    }
    if (toAdd.length > 0) {
      await db.cards.bulkPut(toAdd);
    }
    return toAdd.length;
  });
}

export async function setMetaValue(key: string, value: string): Promise<void> {
  await db.meta.put({ key, value });
}

export async function getMetaValue(key: string): Promise<string | undefined> {
  const row = await db.meta.get(key);
  return row?.value;
}
