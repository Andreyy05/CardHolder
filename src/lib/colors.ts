export interface CardColorOption {
  hex: string;
  labelCs: string;
  labelEn: string;
}

export const CARD_COLORS: CardColorOption[] = [
  { hex: '#1d4ed8', labelCs: 'Modrá', labelEn: 'Blue' },
  { hex: '#15803d', labelCs: 'Zelená', labelEn: 'Green' },
  { hex: '#b91c1c', labelCs: 'Červená', labelEn: 'Red' },
  { hex: '#d97706', labelCs: 'Oranžová', labelEn: 'Amber' },
  { hex: '#0f766e', labelCs: 'Petrolejová', labelEn: 'Teal' },
  { hex: '#7c3aed', labelCs: 'Fialová', labelEn: 'Violet' },
  { hex: '#be185d', labelCs: 'Růžová', labelEn: 'Rose' },
  { hex: '#18181b', labelCs: 'Grafitová', labelEn: 'Graphite' },
  { hex: '#4338ca', labelCs: 'Indigo', labelEn: 'Indigo' },
  { hex: '#a16207', labelCs: 'Okrová', labelEn: 'Ochre' },
  { hex: '#334155', labelCs: 'Břidlicová', labelEn: 'Slate' },
  { hex: '#0369a1', labelCs: 'Azurová', labelEn: 'Sky' },
];

export function getContrastingTextColor(hex: string): '#ffffff' | '#18181b' {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return '#ffffff';
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.48 ? '#18181b' : '#ffffff';
}

export function getCardInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}
