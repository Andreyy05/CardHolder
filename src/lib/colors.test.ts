import { describe, expect, it } from 'vitest';
import { CARD_COLORS, getCardInitials, getContrastingTextColor } from './colors';

describe('colors utilities', () => {
  it('provides 12 curated wallet colors with valid hex codes', () => {
    expect(CARD_COLORS).toHaveLength(12);
    for (const option of CARD_COLORS) {
      expect(option.hex).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(option.labelCs.length).toBeGreaterThan(0);
      expect(option.labelEn.length).toBeGreaterThan(0);
    }
  });

  it('picks readable contrasting text color for dark and light backgrounds', () => {
    expect(getContrastingTextColor('#18181b')).toBe('#ffffff');
    expect(getContrastingTextColor('#1d4ed8')).toBe('#ffffff');
    expect(getContrastingTextColor('#fef08a')).toBe('#18181b');
    expect(getContrastingTextColor('#ffffff')).toBe('#18181b');
    expect(getContrastingTextColor('invalid')).toBe('#ffffff');
  });

  it('extracts two-letter initials from single and multi-word store names', () => {
    expect(getCardInitials('Lidl Plus')).toBe('LP');
    expect(getCardInitials('Dr.Max')).toBe('DR');
    expect(getCardInitials('dm')).toBe('DM');
    expect(getCardInitials('   ')).toBe('?');
  });
});
