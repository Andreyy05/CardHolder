import type { Card } from '../db';
import { CZECH_STORE_TEMPLATES, type StoreTemplate } from './stores';

/**
 * Výsledek automatického rozpoznání obchodu z naskenovaného kódu.
 *
 * - `template`: obchod rozpoznaný podle textu/URL v kódu (např. QR kód obsahující "lidl.cz").
 * - `learned`: obchod odvozený z karty, kterou už uživatel má uloženou a jejíž číslo
 *   začíná stejným prefixem (typicky karta partnera ze stejného věrnostního programu).
 */
export type StoreDetection =
  | { source: 'template'; template: StoreTemplate }
  | { source: 'learned'; name: string; color: string; tags?: string[] };

/**
 * Klíčová slova (bez diakritiky, malými písmeny), podle kterých lze obchod
 * spolehlivě poznat z obsahu QR kódu – typicky z domény v URL.
 * Používáme jen jednoznačná slova, aby nedocházelo k falešným shodám.
 */
const STORE_KEYWORDS: Record<string, string[]> = {
  lidl: ['lidl'],
  albert: ['albert'],
  billa: ['billa'],
  tesco: ['tesco', 'clubcard'],
  kaufland: ['kaufland'],
  penny: ['penny'],
  globus: ['globus'],
  makro: ['makro'],
  zabka: ['zabka'],
  rossmann: ['rossmann'],
  dm: ['dm drogerie', 'dmdrogerie', 'mydm'],
  teta: ['teta drogerie', 'tetadrogerie'],
  sephora: ['sephora'],
  douglas: ['douglas'],
  notino: ['notino'],
  drmax: ['drmax', 'dr max'],
  benu: ['benu'],
  pilulka: ['pilulka'],
  ikea: ['ikea'],
  obi: ['heyobi', 'obi cz'],
  hornbach: ['hornbach'],
  bauhaus: ['bauhaus'],
  jysk: ['jysk'],
  decathlon: ['decathlon'],
  sportisimo: ['sportisimo'],
  intersport: ['intersport'],
  hervis: ['hervis'],
  datart: ['datart'],
  alza: ['alza'],
  hm: ['hm com', 'h m member'],
  deichmann: ['deichmann'],
  bata: ['bata'],
  orlen: ['orlen'],
  mol: ['molmove', 'mol move'],
  shell: ['shell'],
  omv: ['omv'],
  starbucks: ['starbucks'],
  costa: ['costa coffee', 'costacoffee'],
  mcdonalds: ['mcdonalds'],
  kfc: ['kfc'],
  cinemacity: ['cinemacity', 'cinema city'],
  cinestar: ['cinestar'],
  superzoo: ['superzoo', 'super zoo'],
};

/** Minimální délka společného prefixu čísla, aby šlo o stejný věrnostní program. */
const LEARNED_PREFIX_LENGTH = 6;

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Rozpozná obchod podle textu nebo URL obsažené v kódu (hlavně u QR kódů). */
export function detectStoreFromText(value: string): StoreTemplate | undefined {
  const text = ` ${normalize(value)} `;
  if (text.trim().length < 3) return undefined;
  // Čistě číselné kódy žádný název obchodu neobsahují.
  if (/^[\d\s]+$/.test(text)) return undefined;

  for (const [id, keywords] of Object.entries(STORE_KEYWORDS)) {
    if (keywords.some((kw) => text.includes(` ${kw} `))) {
      return CZECH_STORE_TEMPLATES.find((tpl) => tpl.id === id);
    }
  }
  return undefined;
}

/**
 * Najde uloženou kartu, jejíž číslo sdílí s naskenovaným kódem dostatečně dlouhý
 * číselný prefix (stejný věrnostní program). Pokud by prefix odpovídal kartám
 * různých obchodů, nevrací nic, aby nedošlo k chybnému přiřazení.
 */
export function detectStoreFromLearnedCards(
  value: string,
  cards: Pick<Card, 'name' | 'number' | 'color' | 'tags'>[]
): Pick<Card, 'name' | 'color' | 'tags'> | undefined {
  const digits = value.replace(/\s+/g, '');
  if (!/^\d+$/.test(digits) || digits.length < LEARNED_PREFIX_LENGTH + 2) return undefined;
  const prefix = digits.slice(0, LEARNED_PREFIX_LENGTH);

  const matches = cards.filter((card) => {
    const other = card.number.replace(/\s+/g, '');
    return other !== digits && other.startsWith(prefix);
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
