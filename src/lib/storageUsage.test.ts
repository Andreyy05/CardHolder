import { describe, expect, it } from 'vitest';
import { calculateCardsBytes, formatBytes, getStorageEstimate } from './storageUsage';

describe('formatBytes', () => {
  it('formats bytes, kilobytes, megabytes, and gigabytes cleanly', () => {
    expect(formatBytes(0, 'cs')).toBe('0 B');
    expect(formatBytes(512, 'cs')).toBe('512 B');
    expect(formatBytes(2048, 'cs')).toBe('2 KB');
    expect(formatBytes(1.5 * 1024 * 1024, 'en')).toBe('1.5 MB');
    expect(formatBytes(2.25 * 1024 * 1024 * 1024, 'en')).toBe('2.25 GB');
  });
});

describe('calculateCardsBytes', () => {
  it('sums photo blob sizes and text metadata across cards', () => {
    const front = new Blob([new Uint8Array(4000)], { type: 'image/jpeg' });
    const back = new Blob([new Uint8Array(2500)], { type: 'image/jpeg' });

    const res = calculateCardsBytes([
      {
        name: 'Lidl Plus',
        number: '4006381333931',
        notes: 'Rodina',
        tags: ['Potraviny'],
        frontImage: front,
        backImage: back,
        locations: [{ lat: 50.08, lng: 14.42, savedAt: 1000 }],
      },
      {
        name: 'dm',
        number: '12345678',
      },
    ]);

    expect(res.cardCount).toBe(2);
    expect(res.photoCount).toBe(2);
    expect(res.photosBytes).toBe(6500);
    expect(res.cardsDataBytes).toBeGreaterThan(300);
  });
});

describe('getStorageEstimate', () => {
  it('returns an empty object safely when navigator.storage.estimate is unavailable', async () => {
    expect(await getStorageEstimate()).toEqual({});
  });
});
