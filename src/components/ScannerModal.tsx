import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { CameraOff, X } from 'lucide-react';
import type { BarcodeFormat } from '../db';
import { mapZxingFormat } from '../lib/barcode';
import { useI18n } from '../i18n';

interface ScannerModalProps {
  open: boolean;
  onDetected: (value: string, format: BarcodeFormat) => void;
  onClose: () => void;
}

export function ScannerModal({ open, onDetected, onClose }: ScannerModalProps) {
  const { t } = useI18n();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [status, setStatus] = useState<'starting' | 'active' | 'error'>('starting');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!open) return;

    let active = true;
    let controls: { stop: () => void } | null = null;

    const startScanner = async () => {
      setStatus('starting');
      setErrorMessage('');

      if (!window.isSecureContext && window.location.hostname !== 'localhost') {
        setStatus('error');
        setErrorMessage(t.scanner.httpsRequired);
        return;
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus('error');
        setErrorMessage(t.scanner.noCamera);
        return;
      }

      try {
        const reader = new BrowserMultiFormatReader();
        const videoEl = videoRef.current;
        if (!videoEl) return;

        const scannerControls = await reader.decodeFromConstraints(
          {
            video: {
              facingMode: { ideal: 'environment' },
            },
          },
          videoEl,
          (result) => {
            if (!active || !result) return;
            const text = result.getText();
            const fmt = mapZxingFormat(Number(result.getBarcodeFormat()));
            active = false;
            scannerControls.stop();
            onDetected(text, fmt);
          }
        );

        if (!active) {
          scannerControls.stop();
          return;
        }
        controls = scannerControls;
        setStatus('active');
      } catch (err) {
        if (!active) return;
        setStatus('error');
        if (err instanceof Error && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')) {
          setErrorMessage(t.scanner.permissionDenied);
        } else if (err instanceof Error && err.name === 'NotFoundError') {
          setErrorMessage(t.scanner.noCamera);
        } else {
          setErrorMessage(t.scanner.permissionDenied);
        }
      }
    };

    void startScanner();

    return () => {
      active = false;
      controls?.stop();
    };
  }, [open, onDetected, t.scanner]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-zinc-950 text-white"
      role="dialog"
      aria-modal="true"
      aria-label={t.scanner.title}
    >
      <div className="pt-safe flex items-center justify-between px-4 pb-3">
        <h2 className="text-base font-semibold">{t.scanner.title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.scanner.close}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-black">
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className="h-full w-full object-cover"
        />

        {status !== 'error' && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-6">
            <div className="relative h-48 w-full max-w-xs rounded-3xl border-2 border-white/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.48)]">
              <div className="absolute inset-x-4 top-1/2 h-0.5 -translate-y-1/2 bg-red-500/80" />
            </div>
            <p className="mt-5 rounded-full bg-black/65 px-4 py-2 text-center text-sm font-medium text-white backdrop-blur-sm">
              {status === 'starting' ? t.scanner.starting : t.scanner.hint}
            </p>
          </div>
        )}

        {status === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950/95 px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/15 text-red-400">
              <CameraOff className="h-7 w-7" />
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-300">{errorMessage}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 min-h-12 rounded-2xl bg-white px-6 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
            >
              {t.scanner.manualFallback}
            </button>
          </div>
        )}
      </div>

      <div className="pb-safe flex justify-center bg-zinc-950 px-4 pt-3">
        <button
          type="button"
          onClick={onClose}
          className="min-h-12 w-full max-w-xs rounded-2xl bg-white/10 px-5 text-sm font-semibold text-white transition hover:bg-white/20"
        >
          {t.scanner.manualFallback}
        </button>
      </div>
    </div>
  );
}
