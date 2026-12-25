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

/** Zachová plné rozlišení běžných iPhone screenshotů, aby se tenké čáry nerozmazaly. */
const MAX_DECODE_SIDE = 4096;

/** Načte obrázek (screenshot) do plátna v plném rozlišení. */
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
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Výřez části plátna podle poměrných souřadnic (0..1). */
function cropRegion(
  source: HTMLCanvasElement,
  xRatio: number,
  yRatio: number,
  wRatio: number,
  hRatio: number
): HTMLCanvasElement {
  const sx = Math.max(0, Math.round(source.width * xRatio));
  const sy = Math.max(0, Math.round(source.height * yRatio));
  const sw = Math.max(1, Math.min(source.width - sx, Math.round(source.width * wRatio)));
  const sh = Math.max(1, Math.min(source.height - sy, Math.round(source.height * hRatio)));
  const region = document.createElement('canvas');
  region.width = sw;
  region.height = sh;
  const ctx = region.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);
  }
  return region;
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
 * Zkouší hardwarový BarcodeDetector a poté ZXing (HybridBinarizer i GlobalHistogramBinarizer,
 * včetně invertovaných barev pro tmavý režim) na celém snímku i středových výřezech.
 */
export async function decodeCodeFromCanvas(canvas: HTMLCanvasElement): Promise<DecodedCode | null> {
  const native = await tryNativeDetector(canvas);
  if (native) return native;

  const [
    { BrowserMultiFormatReader, HTMLCanvasElementLuminanceSource },
    { BinaryBitmap, DecodeHintType, GlobalHistogramBinarizer, HybridBinarizer, InvertedLuminanceSource },
  ] = await Promise.all([
    import('@zxing/browser'),
    import('@zxing/library'),
  ]);

  const hints = new Map();
  hints.set(DecodeHintType.TRY_HARDER, true);
  const reader = new BrowserMultiFormatReader(hints);

  const attempts: HTMLCanvasElement[] = [
    canvas,
    // Středová karta peněženkových aplikací (Klarna, Apple Wallet…)
    cropRegion(canvas, 0.06, 0.2, 0.88, 0.58),
    cropRegion(canvas, 0.1, 0.28, 0.8, 0.42),
    // Vodorovné pásy přes celou šířku
    cropRegion(canvas, 0, 0.25, 1, 0.45),
    cropRegion(canvas, 0, 0.15, 1, 0.4),
    cropRegion(canvas, 0, 0.45, 1, 0.45),
    cropRegion(canvas, 0, 0, 1, 0.4),
    cropRegion(canvas, 0, 0.6, 1, 0.4),
  ];

  for (const attempt of attempts) {
    const source = new HTMLCanvasElementLuminanceSource(attempt);
    const bitmaps = [
      new BinaryBitmap(new HybridBinarizer(source)),
      new BinaryBitmap(new GlobalHistogramBinarizer(source)),
      new BinaryBitmap(new HybridBinarizer(new InvertedLuminanceSource(source))),
    ];
    for (const bitmap of bitmaps) {
      try {
        const result = reader.decodeBitmap(bitmap);
        const text = result.getText();
        if (text) return { text, format: mapZxingFormat(Number(result.getBarcodeFormat())) };
      } catch {
        // Zkusíme další binarizer / výřez.
      }
    }
  }
  return null;
}
