import { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { Card } from '../db';
import { encodeSharedCard } from '../lib/shareCard';
import { useI18n } from '../i18n';
import { BarcodeCanvas } from './BarcodeCanvas';

interface ShareCardModalProps {
  card: Card | null;
  onClose: () => void;
}

export function ShareCardModal({ card, onClose }: ShareCardModalProps) {
  const { t } = useI18n();
  const payload = useMemo(() => (card ? encodeSharedCard(card) : ''), [card]);

  return (
    <AnimatePresence>
      {card && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-card-title"
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 w-full max-w-sm rounded-[28px] border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 id="share-card-title" className="text-lg font-semibold tracking-tight">
                  {t.detail.shareTitle}
                </h2>
                <p className="truncate text-sm font-medium text-zinc-500 dark:text-zinc-400">
                  {card.name}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.detail.shareClose}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-700 transition hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5">
              <BarcodeCanvas
                value={payload}
                format="qrcode"
                errorLabel={t.detail.renderError}
              />
            </div>

            <p className="mt-4 text-center text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              {t.detail.shareDescription}
            </p>

            {(card.frontImage || card.backImage) && (
              <p className="mt-2 text-center text-[11px] text-zinc-400 dark:text-zinc-500">
                {t.detail.shareNoPhotosNote}
              </p>
            )}

            <button
              type="button"
              onClick={onClose}
              className="mt-5 min-h-12 w-full rounded-2xl bg-zinc-900 px-4 text-sm font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              {t.detail.shareClose}
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
