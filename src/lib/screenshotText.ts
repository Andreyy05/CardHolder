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
  compact: string;
  /** Celý název šablony je spolehlivější než samotné klíčové slovo. */
  isFullName: boolean;
}

function buildCandidates(): OcrCandidate[] {
  const list: OcrCandidate[] = [];
  for (const template of CZECH_STORE_TEMPLATES) {
    const fullName = normalize(template.name);
    const fullCompact = fullName.replace(/\s+/g, '');
    if (fullCompact.length >= 3 && !IGNORED_WORDS.has(fullName)) {
      list.push({ template, phrase: fullName, compact: fullCompact, isFullName: true });
    }
    for (const keyword of STORE_KEYWORDS[template.id] ?? []) {
      const compact = keyword.replace(/\s+/g, '');
      // Krátká slova (např. „c a“, „dm“) jsou v OCR textu příliš nejednoznačná.
      if (compact.length < 3 || IGNORED_WORDS.has(keyword)) continue;
      list.push({ template, phrase: keyword, compact, isFullName: false });
    }
  }
  return list;
}

const OCR_CANDIDATES = buildCandidates();

/** Rychlá kontrola, zda se dva řetězce liší nejvýše v 1 znaku (OCR překlep typu Tchlbo/Tchib0). */
function hasAtMostOneEdit(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
    } else {
      edits++;
      if (edits > 1) return false;
      if (a.length > b.length) i++;
      else if (b.length > a.length) j++;
      else {
        i++;
        j++;
      }
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

/**
 * Najde obchod v textu přečteném ze screenshotu (např. název karty v aplikaci Klarna).
 * Přednost má přesná shoda celého názvu šablony, pak nejdřívější výskyt v textu,
 * a jako záloha 1-znaková tolerance překlepů OCR pro delší názvy (≥ 5 znaků).
 */
export function detectStoreFromScreenshotText(text: string): StoreTemplate | undefined {
  const normalized = normalize(text);
  const padded = ` ${normalized} `;
  if (normalized.length < 3) return undefined;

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
  if (best) return best.candidate.template;

  // Fuzzy záloha pro drobné OCR překlepy v logotypech (Tchib0, BAND1, BestOrive…)
  const words = normalized.split(' ').filter((w) => w.length >= 5 && !IGNORED_WORDS.has(w));
  const joinedPairs = words.slice(0, -1).map((w, idx) => `${w}${words[idx + 1]}`);
  const tokens = [...words, ...joinedPairs];

  for (const token of tokens) {
    const match = OCR_CANDIDATES.find(
      (c) => c.compact.length >= 5 && hasAtMostOneEdit(token, c.compact)
    );
    if (match) return match.template;
  }

  return undefined;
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
