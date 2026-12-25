/**
 * Offline OCR (rozpoznání textu) screenshotů přes Tesseract.js.
 *
 * Všechny soubory (worker, WASM jádro, jazyková data) jsou hostované přímo
 * v aplikaci ve složce /ocr – obrázek ani text nikdy neopouštějí zařízení.
 * Načítají se až při prvním použití a poté je drží offline cache.
 */

const OCR_BASE = '/ocr';
const OCR_TIMEOUT_MS = 45_000;
const OCR_MAX_SIDE = 1200;

function absolute(path: string): string {
  return new URL(path, window.location.origin).href;
}

/** Zmenší screenshot pro rychlejší OCR a volitelně ořízne a invertuje tmavou hlavičku. */
function buildOcrCanvas(
  source: HTMLCanvasElement,
  options?: { topFraction?: number; invert?: boolean }
): HTMLCanvasElement {
  const srcHeight = options?.topFraction
    ? Math.max(1, Math.round(source.height * options.topFraction))
    : source.height;
  const scale = Math.min(1, OCR_MAX_SIDE / Math.max(source.width, srcHeight));

  const out = document.createElement('canvas');
  out.width = Math.max(1, Math.round(source.width * scale));
  out.height = Math.max(1, Math.round(srcHeight * scale));
  const ctx = out.getContext('2d');
  if (!ctx) return source;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(source, 0, 0, source.width, srcHeight, 0, 0, out.width, out.height);

  if (options?.invert) {
    const img = ctx.getImageData(0, 0, out.width, out.height);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      // Převod na invertovaný šedotón (bílý text na tmavém/barevném pozadí -> černý text na bílém)
      const lum = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
      const inv = 255 - lum;
      d[i] = inv;
      d[i + 1] = inv;
      d[i + 2] = inv;
    }
    ctx.putImageData(img, 0, 0);
  }

  return out;
}

export async function recognizeScreenshotText(
  canvas: HTMLCanvasElement,
  shouldStopAfterFirstPass?: (text: string) => boolean
): Promise<string> {
  const { createWorker, OEM } = await import('tesseract.js');

  const worker = await createWorker('eng', OEM.LSTM_ONLY, {
    workerPath: absolute(`${OCR_BASE}/worker.min.js`),
    corePath: absolute(`${OCR_BASE}/core`),
    langPath: absolute(`${OCR_BASE}/lang`),
    workerBlobURL: false,
  });

  let timer: number | undefined;
  try {
    const runWithTimeout = async () => {
      const fullCanvas = buildOcrCanvas(canvas);
      const first = await worker.recognize(fullCanvas);
      const firstText = first.data.text ?? '';
      if (shouldStopAfterFirstPass?.(firstText)) {
        return firstText;
      }

      // Druhý průchod: invertovaná horní polovina screenshotu (chytí bílý text na tmavých/barevných kartách)
      const invertedTop = buildOcrCanvas(canvas, { topFraction: 0.5, invert: true });
      const second = await worker.recognize(invertedTop);
      const secondText = second.data.text ?? '';
      return `${firstText}\n${secondText}`.trim();
    };

    const timeout = new Promise<never>((_, reject) => {
      timer = window.setTimeout(() => reject(new Error('ocr_timeout')), OCR_TIMEOUT_MS);
    });
    return await Promise.race([runWithTimeout(), timeout]);
  } finally {
    if (timer) window.clearTimeout(timer);
    void worker.terminate();
  }
}
