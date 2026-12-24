import { describe, expect, it } from 'vitest';
import {
  detectStore,
  detectStoreFromLearnedCards,
  detectStoreFromText,
} from './storeDetection';

describe('detectStoreFromText', () => {
  it('recognizes stores from URLs and text inside QR codes', () => {
    expect(detectStoreFromText('https://www.lidl.cz/plus?id=123')?.id).toBe('lidl');
    expect(detectStoreFromText('https://www.rossmann.cz/club/ABC')?.id).toBe('rossmann');
    expect(detectStoreFromText('IKEA FAMILY 627598123456')?.id).toBe('ikea');
    expect(detectStoreFromText('https://www.drmax.cz/k/99')?.id).toBe('drmax');
  });

  it('does not guess for pure numeric codes or unrelated text', () => {
    expect(detectStoreFromText('8591234567890')).toBeUndefined();
    expect(detectStoreFromText('https://example.com/member/42')).toBeUndefined();
    // "bata" must match as a whole word, not inside other words
    expect(detectStoreFromText('acrobatab')).toBeUndefined();
  });
});

describe('detectStoreFromLearnedCards', () => {
  const cards = [
    { name: 'Globus Bonus', number: '2701234567891', color: '#ea580c', tags: ['Potraviny'] },
    { name: 'dm', number: '9900112233445', color: '#1e3a8a' },
  ];

  it('suggests store from a saved card with the same number prefix', () => {
    expect(detectStoreFromLearnedCards('2701239999999', cards)?.name).toBe('Globus Bonus');
  });

  it('ignores identical numbers, short codes and ambiguous prefixes', () => {
    expect(detectStoreFromLearnedCards('2701234567891', cards)).toBeUndefined();
    expect(detectStoreFromLearnedCards('27012', cards)).toBeUndefined();
    const ambiguous = [...cards, { name: 'Jiný obchod', number: '2701230000000', color: '#000000' }];
    expect(detectStoreFromLearnedCards('2701238888888', ambiguous)).toBeUndefined();
  });
});

describe('detectStore', () => {
  it('prefers text detection over learned prefixes', () => {
    const result = detectStore('https://lidl.cz/x', []);
    expect(result?.source).toBe('template');
  });

  it('returns undefined when nothing is recognized', () => {
    expect(detectStore('1234567890123', [])).toBeUndefined();
  });
});
