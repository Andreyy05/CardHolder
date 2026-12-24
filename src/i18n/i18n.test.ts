import { describe, expect, it } from 'vitest';
import { cs } from './cs';
import { en } from './en';
import { interpolate } from './index';

function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return collectKeys(value as Record<string, unknown>, path);
    }
    return [path];
  });
}

describe('i18n translations & interpolation', () => {
  it('keeps identical translation keys across Czech and English bundles', () => {
    const csKeys = collectKeys(cs as unknown as Record<string, unknown>).sort();
    const enKeys = collectKeys(en as unknown as Record<string, unknown>).sort();
    expect(enKeys).toEqual(csKeys);
  });

  it('interpolates named placeholders and preserves missing tokens', () => {
    expect(interpolate('Importováno {count} kartiček.', { count: 5 })).toBe(
      'Importováno 5 kartiček.'
    );
    expect(interpolate('Obchod: {name} ({unknown})', { name: 'Lidl Plus' })).toBe(
      'Obchod: Lidl Plus ({unknown})'
    );
  });
});
