import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { CameraOff, Flashlight, X } from 'lucide-react';
import type { BarcodeFormat } from '../db';
import { mapDetectorFormat, mapZxingFormat } from '../lib/barcode';
import { triggerHaptic } from '../lib/haptics';
import { useI18n } from '../i18n';

interface NativeBarcodeResult {
  rawValue?: string;
  format?: string;
}

interface NativeBarcodeDetector {
  detect(source: HTMLVideoElement): Promise<NativeBarcodeResult[]>;
}

interface NativeBarcodeDetectorConstructor {
  new (options?: { formats?: string[] }): NativeBarcodeDetector;
  getSupportedFormats?: () => Promise<string[]>;
}

interface TorchCapabilities extends MediaTrackCapabilities {
  torch?: boolean;
}

interface ScannerModalProps {
  open: boolean;
  onDetected: (value: string, format: BarcodeFormat) => void;
  onClose: () => void;
}

export function ScannerModal({ open, onDetected, onClose }: ScannerModalProps) {
  const { t } = useI18n();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const trackRef = useRef<MediaStreamTrack | null>(null);
  const [status, setStatus] = useState<'starting' | 'active' | 'error'>('starting');
  const [errorMessage, setErrorMessage] = useState('');
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchActive, setTorchActive] = useState(false);

  const inspectTrackForTorch = (stream: MediaStream | null) => {
    const track = stream?.getVideoTracks()?.[0] ?? null;
    trackRef.current = track;
    if (!track || typeof track.getCapabilities !== 'function') {
      setTorchSupported(false);
      return;
    }
    try {
      const caps = track.getCapabilities() as TorchCapabilities;
      setTorchSupported(Boolean(caps?.torch));
    } catch {
      setTorchSupported(false);
    }
  };

  const toggleTorch = async () => {
    const track = trackRef.current;
    if (!track) return;
    const next = !torchActive;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });
      setTorchActive(next);
      triggerHaptic(10);
    } catch {
      setTorchSupported(false);
    }
  };

  useEffect(() => {
    if (!open) return;

    let active = true;
    let zxingControls: { stop: () => void } | null = null;
    let nativeStream: MediaStream | null = null;
    let detectTimer: number | null = null;

    setTorchSupported(false);
    setTorchActive(false);
    trackRef.current = null;

    const finishDetection = (text: string, fmt: BarcodeFormat) => {
      if (!active || !text) return;
      active = false;
      triggerHaptic([15, 30, 15]);
      zxingControls?.stop();
      if (nativeStream) {
        for (const tr of nativeStream.getTracks()) tr.stop();
      }
      onDetected(text, fmt);
    };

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

      const videoEl = videoRef.current;
      if (!videoEl) return;

      // 1. Prefer hardware-accelerated native BarcodeDetector when available
      const DetectorCtor = (
        window as unknown as { BarcodeDetector?: NativeBarcodeDetectorConstructor }
      ).BarcodeDetector;

      if (DetectorCtor) {
        try {
          const desiredFormats = [
            'ean_13',
            'ean_8',
            'upc_a',
            'code_128',
            'code_39',
            'qr_code',
            'pdf417',
            'data_matrix',
            'aztec',
          ];
          const supported =
            typeof DetectorCtor.getSupportedFormats === 'function'
              ? await DetectorCtor.getSupportedFormats()
              : desiredFormats;
          const usable = desiredFormats.filter((f) => supported.includes(f));

          if (usable.length > 0) {
            const detector = new DetectorCtor({ formats: usable });
            const stream = await navigator.mediaDevices.getUserMedia({
              video: { facingMode: { ideal: 'environment' } },
              audio: false,
            });
            if (!active) {
              for (const tr of stream.getTracks()) tr.stop();
              return;
            }
            nativeStream = stream;
            videoEl.srcObject = stream;
            await videoEl.play();
            inspectTrackForTorch(stream);
            setStatus('active');

            const poll = async () => {
              if (!active) return;
              try {
                if (videoEl.readyState >= 2) {
                  const found = await detector.detect(videoEl);
                  if (found.length > 0 && found[0].rawValue) {
                    finishDetection(
                      found[0].rawValue,
                      mapDetectorFormat(found[0].format ?? 'code_128')
                    );
                    return;
                  }
                }
              } catch {}
              if (active) {
                detectTimer = window.setTimeout(() => void poll(), 140);
              }
            };
            void poll();
            return;
          }
        } catch (err) {
          if (
            err instanceof Error &&
            (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')
          ) {
            if (!active) return;
            setStatus('error');
            setErrorMessage(t.scanner.permissionDenied);
            return;
          }
          // Otherwise fall through cleanly to @zxing/browser
        }
      }

      // 2. Universal fallback via @zxing/browser
      try {
        const reader = new BrowserMultiFormatReader();
        const scannerControls = await reader.decodeFromConstraints(
          {
            video: {
              facingMode: { ideal: 'environment' },
            },
          },
          videoEl,
          (result) => {
            if (!active || !result) return;
            finishDetection(
              result.getText(),
              mapZxingFormat(Number(result.getBarcodeFormat()))
            );
          }
        );

        if (!active) {
          scannerControls.stop();
          return;
        }
        zxingControls = scannerControls;
        inspectTrackForTorch(videoEl.srcObject as MediaStream | null);
        setStatus('active');
      } catch (err) {
        if (!active) return;
        setStatus('error');
        if (
          err instanceof Error &&
          (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')
        ) {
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
      if (detectTimer) window.clearTimeout(detectTimer);
      zxingControls?.stop();
      if (nativeStream) {
        for (const tr of nativeStream.getTracks()) tr.stop();
      }
      trackRef.current = null;
    };
  }, [open, onDetected, t.scanner]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black text-white"
      role="dialog"
      aria-modal="true"
      aria-label={t.scanner.title}
    >
      <div className="pt-safe flex items-center justify-between px-4 pb-3">
        <h2 className="text-[17px] font-semibold">{t.scanner.title}</h2>
        <div className="flex items-center gap-2">
          {torchSupported && status === 'active' && (
            <button
              type="button"
              onClick={() => void toggleTorch()}
              aria-label={torchActive ? t.scanner.torchOff : t.scanner.torchOn}
              aria-pressed={torchActive}
              className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                torchActive
                  ? 'bg-amber-400 text-black shadow-md'
                  : 'bg-white/14 text-white hover:bg-white/22'
              }`}
            >
              <Flashlight className="h-5 w-5" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={t.scanner.close}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/14 text-white transition hover:bg-white/22"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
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
            <div className="relative h-48 w-full max-w-xs rounded-[28px] border-2 border-white/85 shadow-[0_0_0_9999px_rgba(0,0,0,0.52)]">
              <div className="absolute inset-x-5 top-1/2 h-0.5 -translate-y-1/2 bg-[#0a84ff]/90 shadow-[0_0_8px_#0a84ff]" />
            </div>
            <p className="mt-5 rounded-full bg-black/65 px-4 py-2 text-center text-sm font-medium text-white backdrop-blur-md">
              {status === 'starting' ? t.scanner.starting : t.scanner.hint}
            </p>
          </div>
        )}

        {status === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/95 px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/15 text-red-400">
              <CameraOff className="h-7 w-7" />
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-300">{errorMessage}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 min-h-12 rounded-full bg-[#0a84ff] px-7 text-sm font-semibold text-white transition hover:bg-[#2190ff]"
            >
              {t.scanner.manualFallback}
            </button>
          </div>
        )}
      </div>

      <div className="pb-safe flex justify-center bg-black px-4 pt-3">
        <button
          type="button"
          onClick={onClose}
          className="min-h-12 w-full max-w-xs rounded-full bg-white/12 px-5 text-sm font-semibold text-white transition hover:bg-white/20"
        >
          {t.scanner.manualFallback}
        </button>
      </div>
    </div>
  );
}
