import { describe, expect, it } from 'vitest';
import {
  SHARE_CARD_PREFIX,
  buildShareCardUrl,
  decodeSharedCard,
  encodeSharedCard,
  extractSharedCardFromSearch,
} from './shareCard';
import { CZECH_STORE_TEMPLATES, findMatchingStoreTemplate } from './stores';

describe('single-card QR sharing', () => {
  it('encodes and decodes a card with Czech diacritics, tags, and notes', () => {
    const encoded = encodeSharedCard({
      name: 'Dr.Max Lékárna',
      number: '4006381333931',
      format: 'ean13',
      color: '#15803d',
      notes: 'Rodinná karta – sleva 5 %',
      tags: ['Lékárna', 'Rodina'],
    });

    expect(encoded.startsWith(SHARE_CARD_PREFIX)).toBe(true);

    const decoded = decodeSharedCard(encoded);
    expect(decoded).toEqual({
      name: 'Dr.Max Lékárna',
      number: '4006381333931',
      format: 'ean13',
      color: '#15803d',
      notes: 'Rodinná karta – sleva 5 %',
      tags: ['Lékárna', 'Rodina'],
    });
  });

  it('returns null for ordinary URLs or barcodes', () => {
    expect(decodeSharedCard('https://example.cz')).toBeNull();
    expect(decodeSharedCard('4006381333931')).toBeNull();
    expect(decodeSharedCard(`${SHARE_CARD_PREFIX}!!!invalid`)).toBeNull();
  });

  it('provides valid Czech store templates with unique IDs', () => {
    expect(CZECH_STORE_TEMPLATES.length).toBeGreaterThanOrEqual(75);
    const ids = new Set<string>();
    for (const tpl of CZECH_STORE_TEMPLATES) {
      expect(ids.has(tpl.id)).toBe(false);
      ids.add(tpl.id);
      expect(tpl.name.length).toBeGreaterThan(0);
      expect(tpl.color).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(tpl.defaultTag.length).toBeGreaterThan(0);
    }
  });

  it('builds and parses shareable deep-link URLs (?import=KARTICKY1:...)', () => {
    const url = buildShareCardUrl(
      {
        name: 'Tesco Clubcard',
        number: '4006381333931',
        format: 'ean13',
        color: '#1d4ed8',
        tags: ['Potraviny'],
      },
      'https://karticky.vercel.app/'
    );

    const parsedUrl = new URL(url);
    const extracted = extractSharedCardFromSearch(parsedUrl.search);
    expect(extracted).toEqual({
      name: 'Tesco Clubcard',
      number: '4006381333931',
      format: 'ean13',
      color: '#1d4ed8',
      tags: ['Potraviny'],
    });
    expect(extractSharedCardFromSearch('')).toBeNull();
  });

  it('matches Czech store templates case- and diacritics-insensitively while typing', () => {
    expect(findMatchingStoreTemplate('drmax')?.id).toBe('drmax');
    expect(findMatchingStoreTemplate('Bata')?.id).toBe('bata');
    expect(findMatchingStoreTemplate('lidl')?.id).toBe('lidl');
    expect(findMatchingStoreTemplate('a')).toBeUndefined();
  });
});
