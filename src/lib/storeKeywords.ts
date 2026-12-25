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

};
