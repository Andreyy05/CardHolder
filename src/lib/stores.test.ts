import { describe, expect, it } from 'vitest';
import {
  CZECH_STORE_TEMPLATES,
  PRESET_TAGS_CS,
  PRESET_TAGS_EN,
  findMatchingStoreTemplate,
} from './stores';

describe('Czech store templates & smart matching', () => {
  it('contains 160+ store templates with unique IDs and valid category tags', () => {
    expect(CZECH_STORE_TEMPLATES.length).toBeGreaterThanOrEqual(160);
    const ids = new Set(CZECH_STORE_TEMPLATES.map((s) => s.id));
    expect(ids.size).toBe(CZECH_STORE_TEMPLATES.length);
    expect(PRESET_TAGS_CS.length).toBe(PRESET_TAGS_EN.length);

    const validTags = new Set<string>(PRESET_TAGS_CS);
    for (const store of CZECH_STORE_TEMPLATES) {
      expect(validTags.has(store.defaultTag)).toBe(true);
      expect(store.color).toMatch(/^#[0-9a-fA-F]{6}$/);
    }
  });

  it('matches store names case-insensitively and without Czech diacritics', () => {
    expect(findMatchingStoreTemplate('lidl')?.id).toBe('lidl');
    expect(findMatchingStoreTemplate('Bata')?.id).toBe('bata');
    expect(findMatchingStoreTemplate('Baťa')?.id).toBe('bata');
    expect(findMatchingStoreTemplate('zabka')?.id).toBe('zabka');
    expect(findMatchingStoreTemplate('Dr.Max')?.id).toBe('drmax');
    expect(findMatchingStoreTemplate('Dobrovsky')?.id).toBe('knihy');
  });

  it('returns undefined for very short or unknown queries', () => {
    expect(findMatchingStoreTemplate('')).toBeUndefined();
    expect(findMatchingStoreTemplate('a')).toBeUndefined();
    expect(findMatchingStoreTemplate('Neexistující Obchod XYZ')).toBeUndefined();
  });
});
