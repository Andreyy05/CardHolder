import { useEffect, useRef, useState } from 'react';
import type { BarcodeFormat } from '../db';
import { isSquareBarcode, renderBarcodeToCanvas } from '../lib/barcode';

interface BarcodeCanvasProps {
  value: string;
  format: BarcodeFormat;
  errorLabel: string;
  compact?: boolean;
}

export function BarcodeCanvas({
  value,
  format,
  errorLabel,
  compact = false,
}: BarcodeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [renderFailed, setRenderFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;

    void renderBarcodeToCanvas(canvas, value, format)
      .then(() => {
        if (!cancelled) setRenderFailed(false);
      })
      .catch(() => {
        if (!cancelled) setRenderFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [value, format]);

  const square = isSquareBarcode(format);

  if (renderFailed) {
    return (
      <div
        role="alert"
        className="flex items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950/40 px-4 py-6 text-center text-sm font-medium text-red-700 dark:text-red-300"
      >
        {errorLabel}
      </div>
    );
  }

  return (
    <div
      className={`flex items-center justify-center rounded-2xl bg-white shadow-inner ring-1 ring-zinc-200/80 ${
        compact ? 'p-3' : 'p-5 sm:p-6'
      }`}
    >
      <canvas
        ref={canvasRef}
        aria-label={`${format.toUpperCase()} ${value}`}
        className={`block h-auto max-w-full ${
          square
            ? compact
              ? 'max-h-36 w-auto'
              : 'max-h-60 w-auto'
            : compact
              ? 'max-h-24 w-full object-contain'
              : 'max-h-40 w-full object-contain'
        }`}
        style={{ imageRendering: 'pixelated' }}
      />
    </div>
  );
}
