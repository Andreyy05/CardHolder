import type { BarcodeFormat } from '../db';

export interface StoreTemplate {
  id: string;
  name: string;
  color: string;
  format: BarcodeFormat;
  defaultTag: string;
}

export const PRESET_TAGS_CS = [
  'Potraviny',
  'Drogerie',
  'Lékárna',
  'Sport',
  'Dům & Zahrada',
  'Elektronika',
  'Oblečení',
  'Ostatní',
] as const;

export const PRESET_TAGS_EN = [
  'Groceries',
  'Drugstore',
  'Pharmacy',
  'Sports',
  'Home & Garden',
  'Electronics',
  'Fashion',
  'Other',
] as const;

export const CZECH_STORE_TEMPLATES: StoreTemplate[] = [
  { id: 'lidl', name: 'Lidl Plus', color: '#0050aa', format: 'qrcode', defaultTag: 'Potraviny' },
  { id: 'albert', name: 'Albert', color: '#0073cf', format: 'qrcode', defaultTag: 'Potraviny' },
  { id: 'billa', name: 'BILLA Bonus', color: '#d97706', format: 'ean13', defaultTag: 'Potraviny' },
  { id: 'tesco', name: 'Tesco Clubcard', color: '#1d4ed8', format: 'ean13', defaultTag: 'Potraviny' },
  { id: 'kaufland', name: 'Kaufland Card', color: '#b91c1c', format: 'qrcode', defaultTag: 'Potraviny' },
  { id: 'penny', name: 'PENNY Karta', color: '#dc2626', format: 'ean13', defaultTag: 'Potraviny' },
  { id: 'globus', name: 'Globus Bonus', color: '#ea580c', format: 'ean13', defaultTag: 'Potraviny' },
  { id: 'dm', name: 'dm active beauty', color: '#1e3a8a', format: 'code128', defaultTag: 'Drogerie' },
  { id: 'rossmann', name: 'ROSSMANN CLUB', color: '#be123c', format: 'qrcode', defaultTag: 'Drogerie' },
  { id: 'teta', name: 'Teta klub', color: '#db2777', format: 'ean13', defaultTag: 'Drogerie' },
  { id: 'drmax', name: 'Dr.Max', color: '#15803d', format: 'ean13', defaultTag: 'Lékárna' },
  { id: 'benu', name: 'BENU Lékárna', color: '#166534', format: 'ean13', defaultTag: 'Lékárna' },
  { id: 'ikea', name: 'IKEA Family', color: '#0058a3', format: 'code128', defaultTag: 'Dům & Zahrada' },
  { id: 'obi', name: 'OBI heyOBI', color: '#c2410c', format: 'qrcode', defaultTag: 'Dům & Zahrada' },
  { id: 'hornbach', name: 'HORNBACH', color: '#ea580c', format: 'code128', defaultTag: 'Dům & Zahrada' },
  { id: 'decathlon', name: 'Decathlon', color: '#0284c7', format: 'ean13', defaultTag: 'Sport' },
  { id: 'sportisimo', name: 'Sportisimo Klub', color: '#0369a1', format: 'code128', defaultTag: 'Sport' },
  { id: 'datart', name: 'DATART', color: '#0f766e', format: 'code128', defaultTag: 'Elektronika' },
  { id: 'alza', name: 'Alza', color: '#16a34a', format: 'qrcode', defaultTag: 'Elektronika' },
  { id: 'knihy', name: 'Knihy Dobrovský', color: '#7c3aed', format: 'ean13', defaultTag: 'Ostatní' },
];
