import { describe, expect, it } from 'vitest';
import { detectStoreFromScreenshotText, extractCardNumberFromText } from './screenshotText';

describe('detectStoreFromScreenshotText', () => {
  it('finds the store name in typical Klarna card screenshot text', () => {
    const klarna = `21:12  5G\nKlarna\nVěrnostní karty\nLidl Plus\nČlenské číslo\n4006381333931`;
    expect(detectStoreFromScreenshotText(klarna)?.id).toBe('lidl');

    expect(detectStoreFromScreenshotText('Klarna\nROSSMANN CLUB\n1234 5678 9012')?.id).toBe('rossmann');
    expect(detectStoreFromScreenshotText('Klarna\nDr.Max\nKarta')?.id).toBe('drmax');
    expect(detectStoreFromScreenshotText('Klarna\nBaťa Klub\n2201234567')?.id).toBe('bata');
    expect(detectStoreFromScreenshotText('Klarna\nTchibo\n4001234567890')?.id).toBe('tchibo');
    expect(detectStoreFromScreenshotText('Klarna\nBANDI\n1234567890123')?.id).toBe('bandi');
    expect(detectStoreFromScreenshotText('Klarna\nBestDrive\n987654321')?.id).toBe('bestdrive');
  });

  it('tolerates minor OCR misreads on stylized store headers', () => {
    expect(detectStoreFromScreenshotText('Tchlbo\nCard')?.id).toBe('tchibo');
    expect(detectStoreFromScreenshotText('BAND1\nVamos')?.id).toBe('bandi');
    expect(detectStoreFromScreenshotText('BestOrive\nServis')?.id).toBe('bestdrive');
  });

  it('prefers full template names over loose keywords', () => {
    // „Tesco Clubcard“ je celý název, „shell“ by bylo jen klíčové slovo
    expect(detectStoreFromScreenshotText('shell tesco clubcard')?.id).toBe('tesco');
  });

  it('ignores wallet app branding and unrelated text', () => {
    expect(detectStoreFromScreenshotText('Klarna\nVěrnostní karty\nPřidat kartu')).toBeUndefined();
    expect(detectStoreFromScreenshotText('')).toBeUndefined();
    // „transaction“ nesmí spustit shodu s obchodem Action
    expect(detectStoreFromScreenshotText('Transaction history')).toBeUndefined();
  });
});

describe('extractCardNumberFromText', () => {
  it('extracts the longest card number including spaced groups', () => {
    expect(extractCardNumberFromText('Lidl Plus\n4006 3813 3393 1\n21:12')).toBe('4006381333931');
    expect(extractCardNumberFromText('Číslo karty: 2701-2345-6789')).toBe('270123456789');
  });

  it('ignores short numbers like time or dates', () => {
    expect(extractCardNumberFromText('21:12 25.12.2026 5G 53 %')).toBeUndefined();
  });
});
