import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Share2, X } from 'lucide-react';
import type { Card } from '../db';
import { triggerHaptic } from '../lib/haptics';
import { buildShareCardUrl, encodeSharedCard } from '../lib/shareCard';
import { useI18n } from '../i18n';
import { BarcodeCanvas } from './BarcodeCanvas';

interface ShareCardModalProps {
  card: Card | null;
  onClose: () => void;
}

export function ShareCardModal({ card, onClose }: ShareCardModalProps) {
  const { t } = useI18n();
  const [linkCopied, setLinkCopied] = useState(false);

  const payload = useMemo(() => (card ? encodeSharedCard(card) : ''), [card]);
  const shareUrl = useMemo(() => (card ? buildShareCardUrl(card) : ''), [card]);

  const handleShareLink = async () => {
    if (!card) return;
    triggerHaptic(10);

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${t.appName} – ${card.name}`,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2400);
    } catch {}
  };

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
            className="relative z-10 w-full max-w-sm rounded-[30px] bg-white p-6 shadow-2xl ring-1 ring-black/8 dark:bg-[#1c1c1e] dark:ring-white/12"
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
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/[0.06] text-zinc-700 transition hover:bg-black/[0.1] dark:bg-white/[0.1] dark:text-zinc-200 dark:hover:bg-white/[0.16]"
              >
                <X className="h-4 w-4 stroke-[2.25]" />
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

            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => void handleShareLink()}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#007aff] px-4 text-[15px] font-semibold text-white transition active:scale-[0.98] hover:bg-[#006be0] dark:bg-[#0a84ff] dark:hover:bg-[#2190ff]"
              >
                {linkCopied ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>{t.detail.shareLinkCopied}</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4" />
                    <span>{t.detail.shareLinkBtn}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="min-h-11 w-full rounded-full bg-black/[0.06] px-4 text-[14px] font-semibold text-zinc-800 transition hover:bg-black/[0.1] dark:bg-white/[0.1] dark:text-zinc-200 dark:hover:bg-white/[0.15]"
              >
                {t.detail.shareClose}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
