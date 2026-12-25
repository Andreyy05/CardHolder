/**
 * Offline OCR (rozpoznání textu) screenshotů přes Tesseract.js.
 *
 * Všechny soubory (worker, WASM jádro, jazyková data) jsou hostované přímo
 * v aplikaci ve složce /ocr – obrázek ani text nikdy neopouštějí zařízení.
 * Načítají se až při prvním použití a poté je drží offline cache.
 */

const OCR_BASE = '/ocr';
const OCR_TIMEOUT_MS = 45_000;

function absolute(path: string): string {
  return new URL(path, window.location.origin).href;
}

export async function recognizeScreenshotText(
  canvas: HTMLCanvasElement,
  onProgress?: (progress: number) => void
): Promise<string> {
  const { createWorker, OEM } = await import('tesseract.js');

  const worker = await createWorker('eng', OEM.LSTM_ONLY, {
    workerPath: absolute(`${OCR_BASE}/worker.min.js`),
    corePath: absolute(`${OCR_BASE}/core`),
    langPath: absolute(`${OCR_BASE}/lang`),
    workerBlobURL: false,
    logger: (msg) => {
      if (msg.status === 'recognizing text') onProgress?.(msg.progress);
    },
  });

  let timer: number | undefined;
  try {
    const recognition = worker.recognize(canvas);
    const timeout = new Promise<never>((_, reject) => {
      timer = window.setTimeout(() => reject(new Error('ocr_timeout')), OCR_TIMEOUT_MS);
    });
    const { data } = await Promise.race([recognition, timeout]);
    return data.text ?? '';
  } finally {
    if (timer) window.clearTimeout(timer);
    void worker.terminate();
  }
}
