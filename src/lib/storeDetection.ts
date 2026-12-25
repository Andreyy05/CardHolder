import type { Card } from '../db';
import { CZECH_STORE_TEMPLATES, type StoreTemplate } from './stores';
import { STORE_KEYWORDS } from './storeKeywords';

/**
 * Výsledek automatického rozpoznání obchodu z naskenovaného kódu.
 *
 * - `template`: obchod rozpoznaný podle textu/URL v kódu nebo alfanumerického prefixu (QR, Aztec, Code 128, Code 39).
 * - `learned`: obchod odvozený z karty, kterou už uživatel má uloženou a jejíž číslo
 *   začíná stejným prefixem (funguje pro všechny čárové i 2D kódy).
 */
export type StoreDetection =
  | { source: 'template'; template: StoreTemplate }
  | { source: 'learned'; name: string; color: string; tags?: string[] };

/** Minimální délka společného prefixu čísla/kódu, aby šlo o stejný věrnostní program. */
const LEARNED_PREFIX_LENGTH = 6;

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Rozpozná obchod podle textu nebo URL obsažené v kódu (QR, Aztec)
 * nebo podle alfanumerického prefixu čárového kódu (Code 128, Code 39).
 */
export function detectStoreFromText(value: string): StoreTemplate | undefined {
  const normalized = normalize(value);
  if (normalized.length < 3) return undefined;
  // Čistě číselné kódy žádný název obchodu neobsahují.
  if (/^[\d\s]+$/.test(normalized)) return undefined;

  const padded = ` ${normalized} `;
  const compact = normalized.replace(/\s+/g, '');

  for (const [id, keywords] of Object.entries(STORE_KEYWORDS)) {
    const matched = keywords.some((kw) => {
      if (padded.includes(` ${kw} `)) return true;
      // Pro 1D čárové kódy typu "IKEA123456" nebo "DRMAX98765" povolíme shodu na začátku kódu.
      const compactKw = kw.replace(/\s+/g, '');
      return compactKw.length >= 4 && compact.startsWith(compactKw);
    });
    if (matched) {
      return CZECH_STORE_TEMPLATES.find((tpl) => tpl.id === id);
    }
  }
  return undefined;
}

/**
 * Najde uloženou kartu, jejíž číslo/kód sdílí s naskenovaným kódem dostatečně dlouhý
 * prefix (funguje pro EAN-13, EAN-8, UPC-A, Code 128 i další kódy). Pokud by prefix
 * odpovídal kartám různých obchodů, nevrací nic, aby nedošlo k chybnému přiřazení.
 */
export function detectStoreFromLearnedCards(
  value: string,
  cards: Pick<Card, 'name' | 'number' | 'color' | 'tags'>[]
): Pick<Card, 'name' | 'color' | 'tags'> | undefined {
  const clean = value.replace(/[\s-]+/g, '').toUpperCase();
  if (clean.length < LEARNED_PREFIX_LENGTH + 2) return undefined;
  const prefix = clean.slice(0, LEARNED_PREFIX_LENGTH);

  const matches = cards.filter((card) => {
    const other = card.number.replace(/[\s-]+/g, '').toUpperCase();
    return other !== clean && other.startsWith(prefix);
  });
  if (matches.length === 0) return undefined;

  const names = new Set(matches.map((card) => normalize(card.name)));
  if (names.size !== 1) return undefined;

  const { name, color, tags } = matches[0];
  return { name, color, tags };
}

export function detectStore(
  value: string,
  cards: Pick<Card, 'name' | 'number' | 'color' | 'tags'>[]
): StoreDetection | undefined {
  const template = detectStoreFromText(value);
  if (template) return { source: 'template', template };

  const learned = detectStoreFromLearnedCards(value, cards);
  if (learned) return { source: 'learned', ...learned };

  return undefined;
}
