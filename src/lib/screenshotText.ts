import { CZECH_STORE_TEMPLATES, type StoreTemplate } from './stores';
import { STORE_KEYWORDS } from './storeKeywords';

/**
 * Slova z rozhraní peněženkových aplikací (Klarna, Apple Wallet…), která nesmí
 * vést k přiřazení obchodu.
 */
const IGNORED_WORDS = new Set(['klarna', 'wallet', 'apple', 'google']);

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

interface OcrCandidate {
  template: StoreTemplate;
  phrase: string;
  /** Celý název šablony je spolehlivější než samotné klíčové slovo. */
  isFullName: boolean;
}

function buildCandidates(): OcrCandidate[] {
  const list: OcrCandidate[] = [];
  for (const template of CZECH_STORE_TEMPLATES) {
    const fullName = normalize(template.name);
    if (fullName.replace(/\s+/g, '').length >= 3 && !IGNORED_WORDS.has(fullName)) {
      list.push({ template, phrase: fullName, isFullName: true });
    }
    for (const keyword of STORE_KEYWORDS[template.id] ?? []) {
      // Krátká slova (např. „c a“, „dm“) jsou v OCR textu příliš nejednoznačná.
      if (keyword.replace(/\s+/g, '').length < 3 || IGNORED_WORDS.has(keyword)) continue;
      list.push({ template, phrase: keyword, isFullName: false });
    }
  }
  return list;
}

const OCR_CANDIDATES = buildCandidates();

/**
 * Najde obchod v textu přečteném ze screenshotu (např. název karty v aplikaci Klarna).
 * Přednost má shoda celého názvu šablony, pak nejdřívější výskyt v textu (nadpis bývá nahoře).
 */
export function detectStoreFromScreenshotText(text: string): StoreTemplate | undefined {
  const padded = ` ${normalize(text)} `;
  if (padded.trim().length < 3) return undefined;

  let best: { candidate: OcrCandidate; index: number } | undefined;
  for (const candidate of OCR_CANDIDATES) {
    const index = padded.indexOf(` ${candidate.phrase} `);
    if (index < 0) continue;
    if (
      !best ||
      (candidate.isFullName && !best.candidate.isFullName) ||
      (candidate.isFullName === best.candidate.isFullName && index < best.index)
    ) {
      best = { candidate, index };
    }
  }
  return best?.candidate.template;
}

/**
 * Vytáhne z OCR textu nejpravděpodobnější číslo karty (nejdelší řada 8–24 číslic,
 * mezery a pomlčky uvnitř čísla jsou povolené). Slouží jako záloha, když se
 * samotný čárový kód na screenshotu přečíst nepodaří.
 */
export function extractCardNumberFromText(text: string): string | undefined {
  const runs = text.match(/\d[\d -]{6,40}\d/g) ?? [];
  let best: string | undefined;
  for (const run of runs) {
    const digits = run.replace(/[ -]+/g, '');
    if (!/^\d{8,24}$/.test(digits)) continue;
    if (!best || digits.length > best.length) best = digits;
  }
  return best;
}
