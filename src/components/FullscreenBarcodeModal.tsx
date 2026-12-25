import { AnimatePresence, motion } from 'framer-motion';
import type { Card } from '../db';
import { formatCardNumberDisplay, isSquareBarcode } from '../lib/barcode';
import { useI18n } from '../i18n';
import { BarcodeCanvas } from './BarcodeCanvas';

interface FullscreenBarcodeModalProps {
  open: boolean;
  card: Card;
  onClose: () => void;
}

export function FullscreenBarcodeModal({
  open,
  card,
  onClose,
}: FullscreenBarcodeModalProps) {
  const { t } = useI18n();
  const is2D = isSquareBarcode(card.format);

  return (
    <AnimatePresence>
      {open && card.format !== 'none' && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={card.name}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-between bg-white p-6 text-black"
        >
          <div className="pt-safe flex w-full items-center justify-between">
            <span className="text-sm font-semibold text-zinc-600">{card.name}</span>
            <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-600">
              {t.detail.fullscreenTapClose}
            </span>
          </div>

          <div className="flex flex-1 items-center justify-center overflow-hidden">
            <div
              className={
                is2D
                  ? 'w-[min(82vw,340px)]'
                  : 'w-[min(76dvh,560px)] rotate-90 transform'
              }
            >
              <BarcodeCanvas
                value={card.number}
                format={card.format}
                errorLabel={t.detail.renderError}
              />
              <p className="tabular-nums mt-3 text-center font-mono text-lg font-bold tracking-widest text-black">
                {formatCardNumberDisplay(card.number, card.format)}
              </p>
            </div>
          </div>

          <div className="pb-safe h-6" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
