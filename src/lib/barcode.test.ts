import { describe, expect, it } from 'vitest';
import {
  computeGS1CheckDigit,
  detectBarcodeFormat,
  formatCardNumberDisplay,
  mapDetectorFormat,
  mapZxingFormat,
  validateBarcodeValue,
} from './barcode';

describe('computeGS1CheckDigit', () => {
  it('computes valid EAN-13, EAN-8, and UPC-A check digits', () => {
    expect(computeGS1CheckDigit('400638133393')).toBe(1);
    expect(computeGS1CheckDigit('9638507')).toBe(4);
    expect(computeGS1CheckDigit('03600029145')).toBe(2);
  });
});

describe('validateBarcodeValue', () => {
  it('validates and normalizes EAN-13 (12 or 13 digits)', () => {
    expect(validateBarcodeValue('4006381333931', 'ean13')).toEqual({
      valid: true,
      normalized: '4006381333931',
    });
    // Auto-appends check digit when 12 digits provided
    expect(validateBarcodeValue('4006 3813 3393', 'ean13')).toEqual({
      valid: true,
      normalized: '4006381333931',
    });
    // Rejects invalid check digit
    expect(validateBarcodeValue('4006381333939', 'ean13')).toMatchObject({
      valid: false,
      errorCode: 'ean13_checksum',
    });
    // Rejects wrong length
    expect(validateBarcodeValue('12345', 'ean13')).toMatchObject({
      valid: false,
      errorCode: 'ean13_length',
    });
  });

  it('validates EAN-8 (7 or 8 digits)', () => {
    expect(validateBarcodeValue('96385074', 'ean8')).toEqual({
      valid: true,
      normalized: '96385074',
    });
    expect(validateBarcodeValue('9638507', 'ean8')).toEqual({
      valid: true,
      normalized: '96385074',
    });
    expect(validateBarcodeValue('96385070', 'ean8')).toMatchObject({
      valid: false,
      errorCode: 'ean8_checksum',
    });
  });

  it('validates UPC-A (11 or 12 digits)', () => {
    expect(validateBarcodeValue('036000291452', 'upca')).toEqual({
      valid: true,
      normalized: '036000291452',
    });
    expect(validateBarcodeValue('03600029145', 'upca')).toEqual({
      valid: true,
      normalized: '036000291452',
    });
    expect(validateBarcodeValue('036000291459', 'upca')).toMatchObject({
      valid: false,
      errorCode: 'upca_checksum',
    });
  });

  it('validates Code 128 ASCII printable characters', () => {
    expect(validateBarcodeValue('  LIDL-2026-AB  ', 'code128')).toEqual({
      valid: true,
      normalized: 'LIDL-2026-AB',
    });
    expect(validateBarcodeValue('Kartička', 'code128')).toMatchObject({
      valid: false,
      errorCode: 'code128_chars',
    });
  });

  it('validates and uppercases Code 39', () => {
    expect(validateBarcodeValue('abc-123', 'code39')).toEqual({
      valid: true,
      normalized: 'ABC-123',
    });
    expect(validateBarcodeValue('ABC@123', 'code39')).toMatchObject({
      valid: false,
      errorCode: 'code39_chars',
    });
  });

  it('validates 2D codes (QR, PDF417, Data Matrix)', () => {
    expect(validateBarcodeValue('https://example.cz/sleva/20', 'qrcode')).toEqual({
      valid: true,
      normalized: 'https://example.cz/sleva/20',
    });
    expect(validateBarcodeValue('Člen #12345', 'pdf417')).toEqual({
      valid: true,
      normalized: 'Člen #12345',
    });
    expect(validateBarcodeValue('DM-998877', 'datamatrix')).toEqual({
      valid: true,
      normalized: 'DM-998877',
    });
    expect(validateBarcodeValue('CD-INKARTA-123456', 'aztec')).toEqual({
      valid: true,
      normalized: 'CD-INKARTA-123456',
    });
    expect(validateBarcodeValue('   ', 'qrcode')).toMatchObject({
      valid: false,
      errorCode: 'empty',
    });
  });
});

describe('formatCardNumberDisplay & mapZxingFormat', () => {
  it('formats standard barcode numbers for readability', () => {
    expect(formatCardNumberDisplay('4006381333931', 'ean13')).toBe('4 006381 333931');
    expect(formatCardNumberDisplay('96385074', 'ean8')).toBe('9638 5074');
    expect(formatCardNumberDisplay('036000291452', 'upca')).toBe('0 36000 29145 2');
  });

  it('maps ZXing and BarcodeDetector format codes accurately', () => {
    expect(mapZxingFormat(0)).toBe('aztec');
    expect(mapZxingFormat(7)).toBe('ean13');
    expect(mapZxingFormat(11)).toBe('qrcode');
    expect(mapZxingFormat(14)).toBe('upca');
    expect(mapZxingFormat(999)).toBe('code128');

    expect(mapDetectorFormat('aztec')).toBe('aztec');
    expect(mapDetectorFormat('ean_13')).toBe('ean13');
    expect(mapDetectorFormat('qr_code')).toBe('qrcode');
    expect(mapDetectorFormat('data_matrix')).toBe('datamatrix');
  });

  it('auto-detects the right barcode format from user input', () => {
    expect(detectBarcodeFormat('4006381333931')).toBe('ean13');
    expect(detectBarcodeFormat('96385074')).toBe('ean8');
    expect(detectBarcodeFormat('036000291452')).toBe('upca');
    expect(detectBarcodeFormat('999888777666555')).toBe('code128');
    expect(detectBarcodeFormat('https://lidl.cz/card/123')).toBe('qrcode');
    expect(detectBarcodeFormat('123456', 'qrcode')).toBe('qrcode');
    expect(detectBarcodeFormat('123456', 'aztec')).toBe('aztec');
    expect(detectBarcodeFormat('')).toBe('none');
  });
});
