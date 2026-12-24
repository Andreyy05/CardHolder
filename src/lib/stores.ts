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
  'Tankování',
  'Jídlo & Káva',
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
  'Fuel',
  'Food & Coffee',
  'Other',
] as const;

export const CZECH_STORE_TEMPLATES: StoreTemplate[] = [
  // Potraviny
  { id: 'lidl', name: 'Lidl Plus', color: '#0050aa', format: 'qrcode', defaultTag: 'Potraviny' },
  { id: 'albert', name: 'Albert', color: '#0073cf', format: 'qrcode', defaultTag: 'Potraviny' },
  { id: 'billa', name: 'BILLA Bonus', color: '#d97706', format: 'ean13', defaultTag: 'Potraviny' },
  { id: 'tesco', name: 'Tesco Clubcard', color: '#1d4ed8', format: 'ean13', defaultTag: 'Potraviny' },
  { id: 'kaufland', name: 'Kaufland Card', color: '#b91c1c', format: 'qrcode', defaultTag: 'Potraviny' },
  { id: 'penny', name: 'PENNY Karta', color: '#dc2626', format: 'ean13', defaultTag: 'Potraviny' },
  { id: 'globus', name: 'Globus Bonus', color: '#ea580c', format: 'ean13', defaultTag: 'Potraviny' },
  { id: 'makro', name: 'makro', color: '#1e3a8a', format: 'code128', defaultTag: 'Potraviny' },
  { id: 'coop', name: 'COOP', color: '#15803d', format: 'ean13', defaultTag: 'Potraviny' },
  { id: 'hruska', name: 'Hruška', color: '#65a30d', format: 'ean13', defaultTag: 'Potraviny' },
  { id: 'flop', name: 'FLOP', color: '#0284c7', format: 'ean13', defaultTag: 'Potraviny' },
  { id: 'norma', name: 'NORMA', color: '#c2410c', format: 'ean13', defaultTag: 'Potraviny' },
  { id: 'jip', name: 'JIP', color: '#b91c1c', format: 'ean13', defaultTag: 'Potraviny' },
  { id: 'zabka', name: 'Žabka', color: '#16a34a', format: 'qrcode', defaultTag: 'Potraviny' },
  { id: 'sklizeno', name: 'Sklizeno', color: '#4d7c0f', format: 'ean13', defaultTag: 'Potraviny' },
  { id: 'delmart', name: 'DELMART', color: '#18181b', format: 'qrcode', defaultTag: 'Potraviny' },
  { id: 'marks-spencer', name: 'Marks & Spencer', color: '#18181b', format: 'code128', defaultTag: 'Potraviny' },

  // Drogerie & kosmetika
  { id: 'dm', name: 'dm active beauty', color: '#1e3a8a', format: 'code128', defaultTag: 'Drogerie' },
  { id: 'rossmann', name: 'ROSSMANN CLUB', color: '#be123c', format: 'qrcode', defaultTag: 'Drogerie' },
  { id: 'teta', name: 'Teta klub', color: '#db2777', format: 'ean13', defaultTag: 'Drogerie' },
  { id: 'sephora', name: 'Sephora', color: '#18181b', format: 'code128', defaultTag: 'Drogerie' },
  { id: 'douglas', name: 'Douglas', color: '#0f766e', format: 'ean13', defaultTag: 'Drogerie' },
  { id: 'marionnaud', name: 'Marionnaud', color: '#7e22ce', format: 'ean13', defaultTag: 'Drogerie' },
  { id: 'yves-rocher', name: 'Yves Rocher', color: '#15803d', format: 'ean13', defaultTag: 'Drogerie' },
  { id: 'notino', name: 'Notino', color: '#18181b', format: 'qrcode', defaultTag: 'Drogerie' },
  { id: 'manufaktura', name: 'Manufaktura', color: '#a16207', format: 'ean13', defaultTag: 'Drogerie' },

  // Lékárna & optika
  { id: 'drmax', name: 'Dr.Max', color: '#15803d', format: 'ean13', defaultTag: 'Lékárna' },
  { id: 'benu', name: 'BENU Lékárna', color: '#166534', format: 'ean13', defaultTag: 'Lékárna' },
  { id: 'alphega', name: 'Alphega lékárna', color: '#0284c7', format: 'ean13', defaultTag: 'Lékárna' },
  { id: 'pilulka', name: 'Pilulka', color: '#0d9488', format: 'qrcode', defaultTag: 'Lékárna' },
  { id: 'grandoptical', name: 'GrandOptical', color: '#b91c1c', format: 'code128', defaultTag: 'Lékárna' },
  { id: 'fokus', name: 'Fokus Optik', color: '#1d4ed8', format: 'code128', defaultTag: 'Lékárna' },

  // Dům, zahrada & nábytek
  { id: 'ikea', name: 'IKEA Family', color: '#0058a3', format: 'code128', defaultTag: 'Dům & Zahrada' },
  { id: 'obi', name: 'OBI heyOBI', color: '#c2410c', format: 'qrcode', defaultTag: 'Dům & Zahrada' },
  { id: 'hornbach', name: 'HORNBACH', color: '#ea580c', format: 'code128', defaultTag: 'Dům & Zahrada' },
  { id: 'bauhaus', name: 'BAUHAUS', color: '#b91c1c', format: 'code128', defaultTag: 'Dům & Zahrada' },
  { id: 'unihobby', name: 'UNI HOBBY', color: '#15803d', format: 'ean13', defaultTag: 'Dům & Zahrada' },
  { id: 'mountfield', name: 'Mountfield', color: '#166534', format: 'ean13', defaultTag: 'Dům & Zahrada' },
  { id: 'xxxlutz', name: 'XXXLutz', color: '#dc2626', format: 'ean13', defaultTag: 'Dům & Zahrada' },
  { id: 'mobelix', name: 'Möbelix', color: '#b91c1c', format: 'ean13', defaultTag: 'Dům & Zahrada' },
  { id: 'sconto', name: 'SCONTO', color: '#1d4ed8', format: 'ean13', defaultTag: 'Dům & Zahrada' },
  { id: 'jysk', name: 'JYSK', color: '#1e40af', format: 'code128', defaultTag: 'Dům & Zahrada' },
  { id: 'asko', name: 'ASKO Nábytek', color: '#be123c', format: 'ean13', defaultTag: 'Dům & Zahrada' },
  { id: 'action', name: 'Action', color: '#1d4ed8', format: 'qrcode', defaultTag: 'Dům & Zahrada' },
  { id: 'pepco', name: 'Pepco', color: '#2563eb', format: 'ean13', defaultTag: 'Dům & Zahrada' },
  { id: 'kik', name: 'KiK myKiK', color: '#dc2626', format: 'qrcode', defaultTag: 'Dům & Zahrada' },

  // Sport & outdoor
  { id: 'decathlon', name: 'Decathlon', color: '#0284c7', format: 'ean13', defaultTag: 'Sport' },
  { id: 'sportisimo', name: 'Sportisimo Klub', color: '#0369a1', format: 'code128', defaultTag: 'Sport' },
  { id: 'intersport', name: 'INTERSPORT', color: '#1e3a8a', format: 'ean13', defaultTag: 'Sport' },
  { id: 'hervis', name: 'Hervis Sports', color: '#1d4ed8', format: 'qrcode', defaultTag: 'Sport' },
  { id: 'hudy', name: 'HUDYsport', color: '#dc2626', format: 'ean13', defaultTag: 'Sport' },
  { id: 'rockpoint', name: 'Rock Point', color: '#334155', format: 'ean13', defaultTag: 'Sport' },
  { id: 'alpinepro', name: 'ALPINE PRO', color: '#b91c1c', format: 'ean13', defaultTag: 'Sport' },

  // Elektronika
  { id: 'datart', name: 'DATART', color: '#0f766e', format: 'code128', defaultTag: 'Elektronika' },
  { id: 'alza', name: 'Alza', color: '#16a34a', format: 'qrcode', defaultTag: 'Elektronika' },
  { id: 'planeo', name: 'PLANEO', color: '#ca8a04', format: 'ean13', defaultTag: 'Elektronika' },
  { id: 'smarty', name: 'Smarty', color: '#ea580c', format: 'qrcode', defaultTag: 'Elektronika' },
  { id: 'istyle', name: 'iSTYLE', color: '#18181b', format: 'qrcode', defaultTag: 'Elektronika' },

  // Oblečení & obuv
  { id: 'hm', name: 'H&M Member', color: '#b91c1c', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'ca', name: 'C&A for you', color: '#18181b', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'deichmann', name: 'Deichmann', color: '#15803d', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'ccc', name: 'CCC Klub', color: '#ea580c', format: 'ean13', defaultTag: 'Oblečení' },
  { id: 'bata', name: 'Baťa Klub', color: '#dc2626', format: 'ean13', defaultTag: 'Oblečení' },
  { id: 'humanic', name: 'HUMANIC', color: '#18181b', format: 'ean13', defaultTag: 'Oblečení' },
  { id: 'newyorker', name: 'NEW YORKER', color: '#18181b', format: 'qrcode', defaultTag: 'Oblečení' },

  // Tankování & cestování
  { id: 'orlen', name: 'ORLEN Tankarta', color: '#dc2626', format: 'qrcode', defaultTag: 'Tankování' },
  { id: 'mol', name: 'MOL Move', color: '#15803d', format: 'qrcode', defaultTag: 'Tankování' },
  { id: 'shell', name: 'Shell ClubSmart', color: '#d97706', format: 'ean13', defaultTag: 'Tankování' },
  { id: 'omv', name: 'OMV MyStation', color: '#0369a1', format: 'qrcode', defaultTag: 'Tankování' },
  { id: 'cd-inkarta', name: 'ČD In Karta', color: '#0284c7', format: 'qrcode', defaultTag: 'Ostatní' },

  // Jídlo, káva, knihy, zábava, mazlíčci
  { id: 'starbucks', name: 'Starbucks Rewards', color: '#166534', format: 'qrcode', defaultTag: 'Jídlo & Káva' },
  { id: 'costa', name: 'Costa Coffee Club', color: '#881337', format: 'qrcode', defaultTag: 'Jídlo & Káva' },
  { id: 'mcdonalds', name: "McDonald's", color: '#ca8a04', format: 'qrcode', defaultTag: 'Jídlo & Káva' },
  { id: 'kfc', name: 'KFC', color: '#b91c1c', format: 'qrcode', defaultTag: 'Jídlo & Káva' },
  { id: 'knihy', name: 'Knihy Dobrovský', color: '#7c3aed', format: 'ean13', defaultTag: 'Ostatní' },
  { id: 'luxor', name: 'Luxor Klub', color: '#1d4ed8', format: 'ean13', defaultTag: 'Ostatní' },
  { id: 'cinemacity', name: 'Cinema City Club', color: '#d97706', format: 'qrcode', defaultTag: 'Ostatní' },
  { id: 'cinestar', name: 'CineStar Club', color: '#b91c1c', format: 'ean13', defaultTag: 'Ostatní' },
  { id: 'superzoo', name: 'Super zoo Family', color: '#15803d', format: 'ean13', defaultTag: 'Ostatní' },
  { id: 'petcenter', name: 'PetCenter', color: '#ea580c', format: 'ean13', defaultTag: 'Ostatní' },
  { id: 'sparkys', name: 'Sparkys', color: '#dc2626', format: 'ean13', defaultTag: 'Ostatní' },
  { id: 'pompo', name: 'POMPO VIP', color: '#0284c7', format: 'ean13', defaultTag: 'Ostatní' },
];

function normalizeForMatch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Finds the best matching Czech store template as the user types a store name.
 */
export function findMatchingStoreTemplate(input: string): StoreTemplate | undefined {
  const q = normalizeForMatch(input);
  if (q.length < 2) return undefined;

  // 1. Exact or prefix match on normalized name or id
  for (const tpl of CZECH_STORE_TEMPLATES) {
    const normName = normalizeForMatch(tpl.name);
    if (normName === q || tpl.id === q || normName.startsWith(q)) {
      return tpl;
    }
  }

  // 2. Word/substring match
  return CZECH_STORE_TEMPLATES.find((tpl) => normalizeForMatch(tpl.name).includes(q));
}
