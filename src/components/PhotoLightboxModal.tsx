import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ZoomIn, ZoomOut } from 'lucide-react';
import { useI18n } from '../i18n';

interface PhotoLightboxModalProps {
  photoUrl: string | null;
  alt: string;
  onClose: () => void;
}

export function PhotoLightboxModal({
  photoUrl,
  alt,
  onClose,
}: PhotoLightboxModalProps) {
  const { t } = useI18n();
  const [zoomScale, setZoomScale] = useState<1 | 2>(1);

  const handleClose = () => {
    setZoomScale(1);
    onClose();
  };

  return (
    <AnimatePresence>
      {photoUrl && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex flex-col bg-black text-white"
        >
          <div className="pt-safe flex items-center justify-between px-4 pb-3">
            <button
              type="button"
              onClick={() => setZoomScale((s) => (s === 1 ? 2 : 1))}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white/15 px-4 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/25"
            >
              {zoomScale === 1 ? (
                <>
                  <ZoomIn className="h-4 w-4" />
                  {t.detail.photoZoomIn}
                </>
              ) : (
                <>
                  <ZoomOut className="h-4 w-4" />
                  {t.detail.photoZoomOut}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleClose}
              aria-label={t.detail.back}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            onDoubleClick={() => setZoomScale((s) => (s === 1 ? 2 : 1))}
            className="pb-safe flex flex-1 items-center justify-center overflow-auto p-4"
          >
            <img
              src={photoUrl}
              alt={alt}
              style={{
                transform: `scale(${zoomScale})`,
                transformOrigin: 'center center',
              }}
              className="max-h-full max-w-full rounded-xl object-contain transition-transform duration-200"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
