import type { BarcodeFormat } from '../db';
import { mapDetectorFormat, mapZxingFormat } from './barcode';

export interface DecodedCode {
  text: string;
  format: BarcodeFormat;
}

interface NativeBarcodeDetector {
  detect(source: CanvasImageSource): Promise<{ rawValue?: string; format?: string }[]>;
}

type NativeBarcodeDetectorCtor = new (options?: { formats?: string[] }) => NativeBarcodeDetector;

/** Nejdelší strana plátna pro dekódování – screenshoty z iPhonu mají přes 2500 px. */
const MAX_DECODE_SIDE = 1800;

/** Načte obrázek (screenshot) do plátna, případně zmenšený na rozumnou velikost. */
export async function loadImageToCanvas(file: Blob, maxSide = MAX_DECODE_SIDE): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('image_load_failed'));
      el.src = url;
    });
    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;
    const scale = Math.min(1, maxSide / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas_unavailable');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Výřez vodorovného pásu plátna (screenshot má kód typicky uprostřed obrazovky). */
function cropBand(source: HTMLCanvasElement, top: number, height: number): HTMLCanvasElement {
  const band = document.createElement('canvas');
  band.width = source.width;
  band.height = Math.max(1, Math.round(height));
  const ctx = band.getContext('2d');
  if (ctx) {
    ctx.drawImage(source, 0, Math.round(top), source.width, band.height, 0, 0, band.width, band.height);
  }
  return band;
}

async function tryNativeDetector(canvas: HTMLCanvasElement): Promise<DecodedCode | null> {
  const Ctor = (window as unknown as { BarcodeDetector?: NativeBarcodeDetectorCtor }).BarcodeDetector;
  if (!Ctor) return null;
  try {
    const detector = new Ctor();
    const found = await detector.detect(canvas);
    const first = found.find((f) => f.rawValue);
    if (first?.rawValue) {
      return { text: first.rawValue, format: mapDetectorFormat(first.format ?? 'code_128') };
    }
  } catch {
    // Nepodporované formáty nebo chyba detektoru – pokračujeme přes ZXing.
  }
  return null;
}

/**
 * Najde čárový nebo 2D kód na screenshotu (např. z aplikace Klarna).
 * Zkouší hardwarový BarcodeDetector a poté ZXing v režimu TRY_HARDER na celém
 * obrázku i na překrývajících se vodorovných pásech.
 */
export async function decodeCodeFromCanvas(canvas: HTMLCanvasElement): Promise<DecodedCode | null> {
  const native = await tryNativeDetector(canvas);
  if (native) return native;

  const [{ BrowserMultiFormatReader }, { DecodeHintType }] = await Promise.all([
    import('@zxing/browser'),
    import('@zxing/library'),
  ]);
  const hints = new Map();
  hints.set(DecodeHintType.TRY_HARDER, true);
  const reader = new BrowserMultiFormatReader(hints);

  const bandHeight = canvas.height * 0.4;
  const attempts: HTMLCanvasElement[] = [
    canvas,
    cropBand(canvas, canvas.height * 0.3, bandHeight),
    cropBand(canvas, canvas.height * 0.15, bandHeight),
    cropBand(canvas, canvas.height * 0.5, bandHeight),
    cropBand(canvas, 0, bandHeight),
    cropBand(canvas, canvas.height * 0.6, bandHeight),
  ];

  for (const attempt of attempts) {
    try {
      const result = reader.decodeFromCanvas(attempt);
      const text = result.getText();
      if (text) return { text, format: mapZxingFormat(Number(result.getBarcodeFormat())) };
    } catch {
      // Na tomto výřezu kód není – zkusíme další.
    }
  }
  return null;
}
