import type { BarcodeFormat } from '../db';

export interface BarcodeFormatInfo {
  id: BarcodeFormat;
  label: string;
  hint: string;
  is2D: boolean;
  isNumeric: boolean;
}

export const BARCODE_FORMATS: BarcodeFormatInfo[] = [
  { id: 'ean13', label: 'EAN-13', hint: '12–13 číslic', is2D: false, isNumeric: true },
  { id: 'ean8', label: 'EAN-8', hint: '7–8 číslic', is2D: false, isNumeric: true },
  { id: 'upca', label: 'UPC-A', hint: '11–12 číslic', is2D: false, isNumeric: true },
  { id: 'code128', label: 'Code 128', hint: 'Čísla a text (ASCII)', is2D: false, isNumeric: false },
  { id: 'code39', label: 'Code 39', hint: 'A–Z, 0–9, - . $ / + %', is2D: false, isNumeric: false },
  { id: 'qrcode', label: 'QR kód', hint: 'Libovolný text nebo odkaz', is2D: true, isNumeric: false },
  { id: 'pdf417', label: 'PDF417', hint: '2D čárový kód', is2D: false, isNumeric: false },
  { id: 'datamatrix', label: 'Data Matrix', hint: '2D maticový kód', is2D: true, isNumeric: false },
  { id: 'aztec', label: 'Aztec', hint: '2D kód (např. ČD In Karta)', is2D: true, isNumeric: false },
  { id: 'none', label: 'Bez kódu (jen foto / číslo)', hint: 'Razítkové či členské karty', is2D: false, isNumeric: false },
];

export const VALID_FORMAT_SET = new Set<BarcodeFormat>(BARCODE_FORMATS.map((f) => f.id));

export type BarcodeErrorCode =
  | 'empty'
  | 'ean13_length'
  | 'ean13_checksum'
  | 'ean8_length'
  | 'ean8_checksum'
  | 'upca_length'
  | 'upca_checksum'
  | 'code128_chars'
  | 'code39_chars';

export interface BarcodeValidationResult {
  valid: boolean;
  normalized: string;
  errorCode?: BarcodeErrorCode;
}

export function computeGS1CheckDigit(digits: string): number {
  let sum = 0;
  const len = digits.length;
  for (let i = 0; i < len; i++) {
    const d = Number(digits[len - 1 - i]);
    sum += i % 2 === 0 ? d * 3 : d;
  }
  return (10 - (sum % 10)) % 10;
}

export function validateBarcodeValue(
  rawValue: string,
  format: BarcodeFormat
): BarcodeValidationResult {
  const trimmed = rawValue.trim();
  if (format === 'none') {
    return { valid: true, normalized: trimmed };
  }
  if (!trimmed) {
    return { valid: false, normalized: '', errorCode: 'empty' };
  }

  switch (format) {
    case 'ean13': {
      const digits = trimmed.replace(/[\s-]+/g, '');
      if (!/^\d{12,13}$/.test(digits)) {
        return { valid: false, normalized: digits, errorCode: 'ean13_length' };
      }
      const expected = computeGS1CheckDigit(digits.slice(0, 12));
      if (digits.length === 12) {
        return { valid: true, normalized: `${digits}${expected}` };
      }
      if (Number(digits[12]) !== expected) {
        return { valid: false, normalized: digits, errorCode: 'ean13_checksum' };
      }
      return { valid: true, normalized: digits };
    }

    case 'ean8': {
      const digits = trimmed.replace(/[\s-]+/g, '');
      if (!/^\d{7,8}$/.test(digits)) {
        return { valid: false, normalized: digits, errorCode: 'ean8_length' };
      }
      const expected = computeGS1CheckDigit(digits.slice(0, 7));
      if (digits.length === 7) {
        return { valid: true, normalized: `${digits}${expected}` };
      }
      if (Number(digits[7]) !== expected) {
        return { valid: false, normalized: digits, errorCode: 'ean8_checksum' };
      }
      return { valid: true, normalized: digits };
    }

    case 'upca': {
      const digits = trimmed.replace(/[\s-]+/g, '');
      if (!/^\d{11,12}$/.test(digits)) {
        return { valid: false, normalized: digits, errorCode: 'upca_length' };
      }
      const expected = computeGS1CheckDigit(digits.slice(0, 11));
      if (digits.length === 11) {
        return { valid: true, normalized: `${digits}${expected}` };
      }
      if (Number(digits[11]) !== expected) {
        return { valid: false, normalized: digits, errorCode: 'upca_checksum' };
      }
      return { valid: true, normalized: digits };
    }

    case 'code128': {
      if (!/^[\x20-\x7E]+$/.test(trimmed)) {
        return { valid: false, normalized: trimmed, errorCode: 'code128_chars' };
      }
      return { valid: true, normalized: trimmed };
    }

    case 'code39': {
      const upper = trimmed.toUpperCase();
      if (!/^[0-9A-Z\-. $/+%]+$/.test(upper)) {
        return { valid: false, normalized: upper, errorCode: 'code39_chars' };
      }
      return { valid: true, normalized: upper };
    }

    case 'qrcode':
    case 'pdf417':
    case 'datamatrix':
    case 'aztec':
      return { valid: true, normalized: trimmed };
  }
}

export function isSquareBarcode(format: BarcodeFormat): boolean {
  return format === 'qrcode' || format === 'datamatrix' || format === 'aztec';
}

/**
 * Automatically chooses the best barcode format for a user-entered value so users
 * don't have to know barcode standards (EAN-13 vs Code 128 vs QR).
 */
export function detectBarcodeFormat(
  rawValue: string,
  preferredFormat?: BarcodeFormat
): BarcodeFormat {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return preferredFormat === 'none' ? 'none' : 'none';
  }

  // Respect explicit 2D preference (e.g. Lidl Plus / Kaufland / Albert QR, ČD Aztec)
  if (
    preferredFormat === 'qrcode' ||
    preferredFormat === 'datamatrix' ||
    preferredFormat === 'pdf417' ||
    preferredFormat === 'aztec'
  ) {
    return preferredFormat;
  }

  // URLs, multiline text, very long strings, or non-ASCII text -> QR code
  if (
    /^https?:\/\//i.test(trimmed) ||
    trimmed.length > 40 ||
    !/^[\x20-\x7E]+$/.test(trimmed)
  ) {
    return 'qrcode';
  }

  const digits = trimmed.replace(/[\s-]+/g, '');

  // If store prefers a specific 1D numeric standard and the value matches it cleanly, keep it
  if (
    (preferredFormat === 'ean13' || preferredFormat === 'ean8' || preferredFormat === 'upca') &&
    validateBarcodeValue(trimmed, preferredFormat).valid
  ) {
    return preferredFormat;
  }

  // Exact valid check-digit matches for standard retail barcodes
  if (/^\d{13}$/.test(digits) && validateBarcodeValue(digits, 'ean13').valid) {
    return 'ean13';
  }
  if (/^\d{8}$/.test(digits) && validateBarcodeValue(digits, 'ean8').valid) {
    return 'ean8';
  }
  if (/^\d{12}$/.test(digits) && validateBarcodeValue(digits, 'upca').valid) {
    return 'upca';
  }

  // Code 128 handles any other numeric or ASCII loyalty card number reliably
  return 'code128';
}

export function formatCardNumberDisplay(number: string, format: BarcodeFormat): string {
  const clean = number.trim();
  if (format === 'ean13' && /^\d{13}$/.test(clean)) {
    return `${clean.slice(0, 1)} ${clean.slice(1, 7)} ${clean.slice(7, 13)}`;
  }
  if (format === 'ean8' && /^\d{8}$/.test(clean)) {
    return `${clean.slice(0, 4)} ${clean.slice(4, 8)}`;
  }
  if (format === 'upca' && /^\d{12}$/.test(clean)) {
    return `${clean.slice(0, 1)} ${clean.slice(1, 6)} ${clean.slice(6, 11)} ${clean.slice(11)}`;
  }
  if (/^\d{8,24}$/.test(clean)) {
    return clean.replace(/(.{4})/g, '$1 ').trim();
  }
  return clean;
}

async function loadBwipEncoders() {
  return import('bwip-js/browser').then(
    ({
      azteccode,
      code128,
      code39,
      datamatrix,
      ean13,
      ean8,
      pdf417,
      qrcode,
      upca,
    }) => ({
      ean13,
      ean8,
      upca,
      code128,
      code39,
      qrcode,
      pdf417,
      datamatrix,
      aztec: azteccode,
    })
  );
}

export function preloadBarcodeRenderer(): void {
  void loadBwipEncoders();
}

export async function renderBarcodeToCanvas(
  canvas: HTMLCanvasElement,
  value: string,
  format: BarcodeFormat
): Promise<void> {
  if (format === 'none') {
    throw new Error('Cannot render barcode for format "none"');
  }
  const check = validateBarcodeValue(value, format);
  if (!check.valid) {
    throw new Error(check.errorCode ?? 'Invalid barcode value');
  }

  const encoders = await loadBwipEncoders();

  const is2D = isSquareBarcode(format);
  const bcid = format === 'aztec' ? 'azteccode' : format;
  const options: import('bwip-js/browser').RenderOptions = {
    bcid,
    text: check.normalized,
    scale: is2D ? 6 : 4,
    includetext: false,
    backgroundcolor: 'ffffff',
    paddingwidth: is2D ? 8 : 12,
    paddingheight: is2D ? 8 : 10,
  };

  if (!is2D && format !== 'pdf417') {
    options.height = 24;
  }

  encoders[format](canvas, options);
}

/**
 * Maps @zxing/library BarcodeFormat numeric enum values to our BarcodeFormat.
 */
export function mapZxingFormat(zxingFormat: number): BarcodeFormat {
  // @zxing/library BarcodeFormat enum values:
  // AZTEC = 0, CODE_39 = 2, CODE_128 = 4, DATA_MATRIX = 5, EAN_8 = 6, EAN_13 = 7, PDF_417 = 10, QR_CODE = 11, UPC_A = 14
  switch (zxingFormat) {
    case 0:
      return 'aztec';
    case 2:
      return 'code39';
    case 4:
      return 'code128';
    case 5:
      return 'datamatrix';
    case 6:
      return 'ean8';
    case 7:
      return 'ean13';
    case 10:
      return 'pdf417';
    case 11:
      return 'qrcode';
    case 14:
      return 'upca';
    default:
      return 'code128';
  }
}

/**
 * Maps Web BarcodeDetector format strings to our BarcodeFormat.
 */
export function mapDetectorFormat(detectorFormat: string): BarcodeFormat {
  switch (detectorFormat.toLowerCase()) {
    case 'ean_13':
      return 'ean13';
    case 'ean_8':
      return 'ean8';
    case 'upc_a':
      return 'upca';
    case 'code_39':
      return 'code39';
    case 'code_128':
      return 'code128';
    case 'qr_code':
      return 'qrcode';
    case 'pdf417':
      return 'pdf417';
    case 'data_matrix':
      return 'datamatrix';
    case 'aztec':
      return 'aztec';
    default:
      return 'code128';
  }
}
