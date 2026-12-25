/**
 * Klíčová slova (bez diakritiky, malými písmeny) pokrývající všech 82 českých obchodů,
 * podle kterých lze obchod spolehlivě poznat z QR/Aztec kódu (URL, text) nebo z prefixu
 * alfanumerického čárového kódu (Code 128 / Code 39).
 */
export const STORE_KEYWORDS: Record<string, string[]> = {
  // Potraviny
  lidl: ['lidl'],
  albert: ['albert'],
  billa: ['billa'],
  tesco: ['tesco', 'clubcard'],
  kaufland: ['kaufland'],
  penny: ['penny'],
  globus: ['globus'],
  makro: ['makro'],
  coop: ['coop'],
  hruska: ['hruska', 'mujhruska'],
  flop: ['flop'],
  norma: ['norma'],
  jip: ['jip', 'jip potraviny'],
  zabka: ['zabka'],
  sklizeno: ['sklizeno'],
  delmart: ['delmart'],
  'marks-spencer': ['marksandspencer', 'marks spencer'],

  // Drogerie & kosmetika
  dm: ['dm drogerie', 'dmdrogerie', 'mydm'],
  rossmann: ['rossmann'],
  teta: ['teta drogerie', 'tetadrogerie', 'tetaklub'],
  sephora: ['sephora'],
  douglas: ['douglas'],
  marionnaud: ['marionnaud'],
  'yves-rocher': ['yves rocher', 'yvesrocher'],
  notino: ['notino'],
  manufaktura: ['manufaktura'],

  // Lékárna & optika
  drmax: ['drmax', 'dr max'],
  benu: ['benu'],
  alphega: ['alphega'],
  pilulka: ['pilulka'],
  grandoptical: ['grandoptical', 'grand optical'],
  fokus: ['fokusoptik', 'fokus optik'],

  // Dům, zahrada & nábytek
  ikea: ['ikea'],
  obi: ['heyobi', 'obi cz', 'obicard'],
  hornbach: ['hornbach'],
  bauhaus: ['bauhaus'],
  unihobby: ['unihobby', 'uni hobby'],
  mountfield: ['mountfield'],
  xxxlutz: ['xxxlutz'],
  mobelix: ['mobelix'],
  sconto: ['sconto'],
  jysk: ['jysk'],
  asko: ['asko', 'askonabytek'],
  action: ['action'],
  pepco: ['pepco'],
  kik: ['mykik', 'kik'],

  // Sport & outdoor
  decathlon: ['decathlon'],
  sportisimo: ['sportisimo'],
  intersport: ['intersport'],
  hervis: ['hervis'],
  hudy: ['hudysport', 'hudy'],
  rockpoint: ['rockpoint', 'rock point'],
  alpinepro: ['alpinepro', 'alpine pro'],

  // Elektronika
  datart: ['datart'],
  alza: ['alza'],
  planeo: ['planeo'],
  smarty: ['smarty'],
  istyle: ['istyle'],

  // Oblečení & obuv
  hm: ['hm com', 'h m member'],
  ca: ['c a', 'canda'],
  deichmann: ['deichmann'],
  ccc: ['ccc'],
  bata: ['bata'],
  humanic: ['humanic'],
  newyorker: ['newyorker', 'new yorker'],

  // Tankování & cestování
  orlen: ['orlen', 'tankarta'],
  mol: ['molmove', 'mol move'],
  shell: ['shell', 'clubsmart'],
  omv: ['omv', 'mystation'],
  'cd-inkarta': ['cd cz', 'ceskedrahy', 'inkarta', 'in karta'],

  // Jídlo, káva, knihy, zábava, mazlíčci
  starbucks: ['starbucks'],
  costa: ['costa coffee', 'costacoffee'],
  mcdonalds: ['mcdonalds'],
  kfc: ['kfc'],
  knihy: ['knihydobrovsky', 'knihy dobrovsky', 'dobrovsky'],
  luxor: ['luxor'],
  cinemacity: ['cinemacity', 'cinema city'],
  cinestar: ['cinestar'],
  superzoo: ['superzoo', 'super zoo'],
  petcenter: ['petcenter', 'pet center'],
  sparkys: ['sparkys'],
  pompo: ['pompo'],
};
