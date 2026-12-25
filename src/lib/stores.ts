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
  { id: 'cd-inkarta', name: 'ČD In Karta', color: '#0284c7', format: 'aztec', defaultTag: 'Ostatní' },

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

  // Další káva, jídlo & potraviny
  { id: 'tchibo', name: 'TchiboCard', color: '#1e3a8a', format: 'qrcode', defaultTag: 'Jídlo & Káva' },
  { id: 'crosscafe', name: 'CrossCafe', color: '#7c2d12', format: 'qrcode', defaultTag: 'Jídlo & Káva' },
  { id: 'bageterie', name: 'Bageterie Boulevard', color: '#15803d', format: 'qrcode', defaultTag: 'Jídlo & Káva' },
  { id: 'paul', name: 'PAUL', color: '#18181b', format: 'qrcode', defaultTag: 'Jídlo & Káva' },
  { id: 'burger-king', name: 'Burger King', color: '#d97706', format: 'qrcode', defaultTag: 'Jídlo & Káva' },
  { id: 'popeyes', name: 'Popeyes', color: '#ea580c', format: 'qrcode', defaultTag: 'Jídlo & Káva' },
  { id: 'subway', name: 'Subway', color: '#15803d', format: 'qrcode', defaultTag: 'Jídlo & Káva' },
  { id: 'nespresso', name: 'Nespresso', color: '#18181b', format: 'code128', defaultTag: 'Jídlo & Káva' },
  { id: 'oxalis', name: 'Oxalis', color: '#4d7c0f', format: 'ean13', defaultTag: 'Jídlo & Káva' },
  { id: 'lindt', name: 'Lindt', color: '#a16207', format: 'qrcode', defaultTag: 'Jídlo & Káva' },
  { id: 'fruitisimo', name: 'Fruitisimo', color: '#db2777', format: 'qrcode', defaultTag: 'Jídlo & Káva' },
  { id: 'ugo', name: 'UGO', color: '#65a30d', format: 'qrcode', defaultTag: 'Jídlo & Káva' },
  { id: 'rohlik', name: 'Rohlík.cz', color: '#16a34a', format: 'qrcode', defaultTag: 'Potraviny' },
  { id: 'kosik', name: 'Košík.cz', color: '#0284c7', format: 'qrcode', defaultTag: 'Potraviny' },
  { id: 'ratio', name: 'RATIO', color: '#1d4ed8', format: 'ean13', defaultTag: 'Potraviny' },
  { id: 'tamda', name: 'Tamda Foods', color: '#dc2626', format: 'code128', defaultTag: 'Potraviny' },
  { id: 'country-life', name: 'Country Life', color: '#65a30d', format: 'ean13', defaultTag: 'Potraviny' },
  { id: 'svet-plodu', name: 'Svět plodů', color: '#a16207', format: 'qrcode', defaultTag: 'Potraviny' },

  // Další drogerie, kosmetika, lékárna & optika
  { id: 'rituals', name: 'Rituals', color: '#18181b', format: 'qrcode', defaultTag: 'Drogerie' },
  { id: 'lush', name: 'LUSH', color: '#18181b', format: 'qrcode', defaultTag: 'Drogerie' },
  { id: 'loccitane', name: "L'Occitane", color: '#ca8a04', format: 'ean13', defaultTag: 'Drogerie' },
  { id: 'kiko', name: 'KIKO Milano', color: '#be185d', format: 'qrcode', defaultTag: 'Drogerie' },
  { id: 'fann', name: 'FAnn parfumerie', color: '#7e22ce', format: 'ean13', defaultTag: 'Drogerie' },
  { id: 'dermacol', name: 'Dermacol', color: '#be123c', format: 'ean13', defaultTag: 'Drogerie' },
  { id: 'botanicus', name: 'Botanicus', color: '#166534', format: 'ean13', defaultTag: 'Drogerie' },
  { id: 'profimed', name: 'PROFIMED', color: '#0284c7', format: 'ean13', defaultTag: 'Drogerie' },
  { id: 'eiffel', name: 'Eiffel Optic', color: '#1e3a8a', format: 'code128', defaultTag: 'Lékárna' },
  { id: 'alensa', name: 'Alensa', color: '#0284c7', format: 'qrcode', defaultTag: 'Lékárna' },
  { id: 'lekarnacz', name: 'Lékárna.cz', color: '#15803d', format: 'qrcode', defaultTag: 'Lékárna' },
  { id: 'moje-lekarna', name: 'Moje lékárna', color: '#16a34a', format: 'ean13', defaultTag: 'Lékárna' },
  { id: 'doctor-optic', name: 'Doctor Optic', color: '#0f766e', format: 'code128', defaultTag: 'Lékárna' },

  // Další oblečení, obuv & spodní prádlo
  { id: 'zara', name: 'Zara', color: '#18181b', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'reserved', name: 'Reserved', color: '#18181b', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'mohito', name: 'Mohito', color: '#be185d', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'cropp', name: 'Cropp', color: '#18181b', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'house', name: 'House', color: '#334155', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'sinsay', name: 'Sinsay', color: '#18181b', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'peek-cloppenburg', name: 'Peek & Cloppenburg', color: '#1e3a8a', format: 'ean13', defaultTag: 'Oblečení' },
  { id: 'halfprice', name: 'HalfPrice', color: '#dc2626', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'orsay', name: 'Orsay', color: '#be123c', format: 'ean13', defaultTag: 'Oblečení' },
  { id: 'tatuum', name: 'TATUUM', color: '#334155', format: 'ean13', defaultTag: 'Oblečení' },
  { id: 'lindex', name: 'Lindex', color: '#be123c', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'kappahl', name: 'Kappahl', color: '#18181b', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'soliver', name: 's.Oliver', color: '#b91c1c', format: 'ean13', defaultTag: 'Oblečení' },
  { id: 'tommy', name: 'Tommy Hilfiger', color: '#1e3a8a', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'calvin-klein', name: 'Calvin Klein', color: '#18181b', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'guess', name: 'GUESS', color: '#18181b', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'eobuv', name: 'eobuv.cz', color: '#18181b', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'footshop', name: 'Footshop', color: '#18181b', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'officeshoes', name: 'Office Shoes', color: '#1d4ed8', format: 'ean13', defaultTag: 'Oblečení' },
  { id: 'rieker', name: 'Rieker', color: '#b91c1c', format: 'ean13', defaultTag: 'Oblečení' },
  { id: 'astratex', name: 'Astratex', color: '#be185d', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'intimissimi', name: 'Intimissimi', color: '#18181b', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'calzedonia', name: 'Calzedonia', color: '#18181b', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'tezenis', name: 'Tezenis', color: '#18181b', format: 'qrcode', defaultTag: 'Oblečení' },

  // Další sport & fitness
  { id: 'nike', name: 'Nike', color: '#18181b', format: 'qrcode', defaultTag: 'Sport' },
  { id: 'adidas', name: 'adidas adiClub', color: '#18181b', format: 'qrcode', defaultTag: 'Sport' },
  { id: 'puma', name: 'PUMA', color: '#18181b', format: 'qrcode', defaultTag: 'Sport' },
  { id: 'under-armour', name: 'Under Armour', color: '#18181b', format: 'qrcode', defaultTag: 'Sport' },
  { id: 'a3sport', name: 'A3 Sport', color: '#b91c1c', format: 'ean13', defaultTag: 'Sport' },
  { id: 'hanibal', name: 'Hanibal', color: '#15803d', format: 'ean13', defaultTag: 'Sport' },
  { id: 'form-factory', name: 'Form Factory', color: '#dc2626', format: 'qrcode', defaultTag: 'Sport' },
  { id: 'john-reed', name: 'JOHN REED', color: '#18181b', format: 'qrcode', defaultTag: 'Sport' },

  // Další dům, zahrada & elektronika
  { id: 'tedi', name: 'TEDi', color: '#1e40af', format: 'qrcode', defaultTag: 'Dům & Zahrada' },
  { id: 'flying-tiger', name: 'Flying Tiger', color: '#18181b', format: 'qrcode', defaultTag: 'Dům & Zahrada' },
  { id: 'tescoma', name: 'TESCOMA', color: '#dc2626', format: 'ean13', defaultTag: 'Dům & Zahrada' },
  { id: 'orion', name: 'Orion domácí potřeby', color: '#0284c7', format: 'ean13', defaultTag: 'Dům & Zahrada' },
  { id: 'bonami', name: 'Bonami', color: '#0f766e', format: 'qrcode', defaultTag: 'Dům & Zahrada' },
  { id: '4home', name: '4home', color: '#ea580c', format: 'qrcode', defaultTag: 'Dům & Zahrada' },
  { id: 'iwant', name: 'iWant', color: '#18181b', format: 'qrcode', defaultTag: 'Elektronika' },
  { id: 'mp', name: 'Mobil Pohotovost', color: '#dc2626', format: 'qrcode', defaultTag: 'Elektronika' },
  { id: 'allegro', name: 'Allegro', color: '#ea580c', format: 'qrcode', defaultTag: 'Elektronika' },
  { id: 'electroworld', name: 'Electro World', color: '#1d4ed8', format: 'ean13', defaultTag: 'Elektronika' },

  // Další tankování, doprava, knihy, hračky, mazlíčci & šperky
  { id: 'eurooil', name: 'EuroOil', color: '#0284c7', format: 'qrcode', defaultTag: 'Tankování' },
  { id: 'robin-oil', name: 'Robin Oil', color: '#15803d', format: 'qrcode', defaultTag: 'Tankování' },
  { id: 'leo-express', name: 'Leo Express Smile', color: '#18181b', format: 'qrcode', defaultTag: 'Ostatní' },
  { id: 'regiojet', name: 'RegioJet', color: '#ca8a04', format: 'qrcode', defaultTag: 'Ostatní' },
  { id: 'pid', name: 'PID Lítačka', color: '#0284c7', format: 'qrcode', defaultTag: 'Ostatní' },
  { id: 'megaknihy', name: 'Megaknihy', color: '#1d4ed8', format: 'qrcode', defaultTag: 'Ostatní' },
  { id: 'kosmas', name: 'Kosmas', color: '#15803d', format: 'ean13', defaultTag: 'Ostatní' },
  { id: 'pantarhei', name: 'Panta Rhei', color: '#0f766e', format: 'ean13', defaultTag: 'Ostatní' },
  { id: 'bambule', name: 'Bambule', color: '#dc2626', format: 'ean13', defaultTag: 'Ostatní' },
  { id: 'dracik', name: 'Dráčik', color: '#1d4ed8', format: 'ean13', defaultTag: 'Ostatní' },
  { id: 'lego', name: 'LEGO Insiders', color: '#dc2626', format: 'qrcode', defaultTag: 'Ostatní' },
  { id: 'zoohit', name: 'zoohit', color: '#15803d', format: 'qrcode', defaultTag: 'Ostatní' },
  { id: 'spokojeny-pes', name: 'Spokojený pes', color: '#ea580c', format: 'qrcode', defaultTag: 'Ostatní' },
  { id: 'pandora', name: 'PANDORA', color: '#be185d', format: 'qrcode', defaultTag: 'Ostatní' },
  { id: 'swarovski', name: 'Swarovski', color: '#1e3a8a', format: 'qrcode', defaultTag: 'Ostatní' },

  // Pánská a česká móda, obuv & spodní prádlo
  { id: 'bandi', name: 'BANDI Vamos', color: '#18181b', format: 'ean13', defaultTag: 'Oblečení' },
  { id: 'blazek', name: 'Blažek', color: '#18181b', format: 'ean13', defaultTag: 'Oblečení' },
  { id: 'kara', name: 'KARA', color: '#334155', format: 'ean13', defaultTag: 'Oblečení' },
  { id: 'bushman', name: 'BUSHMAN', color: '#4d7c0f', format: 'ean13', defaultTag: 'Oblečení' },
  { id: 'wojas', name: 'WOJAS', color: '#18181b', format: 'ean13', defaultTag: 'Oblečení' },
  { id: 'tamaris', name: 'Tamaris', color: '#be185d', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'gant', name: 'GANT', color: '#1e3a8a', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'lacoste', name: 'Lacoste', color: '#15803d', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'levis', name: "Levi's", color: '#b91c1c', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'replay', name: 'Replay', color: '#18181b', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'vans', name: 'Vans', color: '#18181b', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'converse', name: 'Converse', color: '#18181b', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'etam', name: 'Etam', color: '#be185d', format: 'qrcode', defaultTag: 'Oblečení' },
  { id: 'triumph', name: 'Triumph', color: '#b91c1c', format: 'ean13', defaultTag: 'Oblečení' },

  // Auto, pneuservisy, autodíly & myčky
  { id: 'bestdrive', name: 'BestDrive', color: '#ea580c', format: 'code128', defaultTag: 'Tankování' },
  { id: 'autokelly', name: 'Auto Kelly', color: '#dc2626', format: 'code128', defaultTag: 'Tankování' },
  { id: 'euromaster', name: 'Euromaster', color: '#1d4ed8', format: 'code128', defaultTag: 'Tankování' },
  { id: 'pneuboss', name: 'Pneuboss', color: '#18181b', format: 'code128', defaultTag: 'Tankování' },
  { id: 'imo', name: 'IMO Car Wash', color: '#0284c7', format: 'qrcode', defaultTag: 'Tankování' },
  { id: 'tank-ono', name: 'Tank ONO', color: '#dc2626', format: 'code128', defaultTag: 'Tankování' },
  { id: 'bp', name: 'BP', color: '#15803d', format: 'ean13', defaultTag: 'Tankování' },
  { id: 'skoda', name: 'MyŠKODA', color: '#15803d', format: 'qrcode', defaultTag: 'Tankování' },

  // Sport, wellness, dílna & ostatní
  { id: 'multisport', name: 'MultiSport', color: '#dc2626', format: 'code128', defaultTag: 'Sport' },
  { id: 'husky', name: 'Husky', color: '#0369a1', format: 'ean13', defaultTag: 'Sport' },
  { id: 'kilpi', name: 'Kilpi', color: '#dc2626', format: 'ean13', defaultTag: 'Sport' },
  { id: 'loap', name: 'LOAP', color: '#1d4ed8', format: 'ean13', defaultTag: 'Sport' },
  { id: 'aquapalace', name: 'Aquapalace Praha', color: '#0284c7', format: 'qrcode', defaultTag: 'Ostatní' },
  { id: 'saunia', name: 'Saunia', color: '#7c2d12', format: 'qrcode', defaultTag: 'Ostatní' },
  { id: 'infinit', name: 'Infinit', color: '#0f766e', format: 'qrcode', defaultTag: 'Ostatní' },
  { id: 'knihcentrum', name: 'Knihcentrum', color: '#1d4ed8', format: 'ean13', defaultTag: 'Ostatní' },
  { id: 'albi', name: 'Albi', color: '#0284c7', format: 'ean13', defaultTag: 'Ostatní' },
  { id: 'eta', name: 'ETA', color: '#dc2626', format: 'ean13', defaultTag: 'Elektronika' },
  { id: 'karcher', name: 'Kärcher', color: '#ca8a04', format: 'code128', defaultTag: 'Dům & Zahrada' },
  { id: 'bosch', name: 'Bosch', color: '#0284c7', format: 'qrcode', defaultTag: 'Dům & Zahrada' },
  { id: 'makita', name: 'Makita', color: '#0f766e', format: 'code128', defaultTag: 'Dům & Zahrada' },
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
