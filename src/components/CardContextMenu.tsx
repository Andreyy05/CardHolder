import { AnimatePresence, motion } from 'framer-motion';
import { Pencil, QrCode, Star, Trash2 } from 'lucide-react';
import type { Card } from '../db';
import { getCardInitials, getContrastingTextColor } from '../lib/colors';
import { useI18n } from '../i18n';

interface CardContextMenuProps {
  card: Card | null;
  onClose: () => void;
  onOpen: (card: Card) => void;
  onToggleFavorite: (id: string) => void;
  onShare: (card: Card) => void;
  onEdit: (card: Card) => void;
  onDelete: (card: Card) => void;
}

export function CardContextMenu({
  card,
  onClose,
  onOpen,
  onToggleFavorite,
  onShare,
  onEdit,
  onDelete,
}: CardContextMenuProps) {
  const { t } = useI18n();

  return (
    <AnimatePresence>
      {card && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/55 backdrop-blur-md"
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={card.name}
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 12 }}
            transition={{ type: 'spring', stiffness: 440, damping: 32 }}
            className="relative z-10 w-full max-w-[270px] space-y-3"
          >
            <div
              onClick={() => {
                onClose();
                onOpen(card);
              }}
              style={{
                backgroundColor: card.color,
                color: getContrastingTextColor(card.color),
              }}
              className="flex cursor-pointer items-center gap-3 rounded-[22px] p-4 shadow-2xl ring-1 ring-white/20"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-sm font-bold">
                {getCardInitials(card.name)}
              </div>
              <div className="min-w-0">
                <div className="truncate text-base font-bold">{card.name}</div>
                {card.tags?.[0] && (
                  <div className="truncate text-xs opacity-80">{card.tags[0]}</div>
                )}
              </div>
            </div>

            <div className="ios-glass divide-y divide-black/10 overflow-hidden rounded-[20px] ring-1 ring-black/8 dark:divide-white/12 dark:ring-white/14">
              <button
                type="button"
                onClick={() => {
                  onToggleFavorite(card.id);
                  onClose();
                }}
                className="flex min-h-12 w-full items-center justify-between px-4 text-[15px] font-medium text-black transition active:bg-black/5 dark:text-white dark:active:bg-white/10"
              >
                <span>
                  {card.favorite ? t.detail.favoriteRemove : t.detail.favoriteAdd}
                </span>
                <Star
                  className={`h-4 w-4 ${
                    card.favorite ? 'fill-amber-400 text-amber-400' : ''
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onShare(card);
                }}
                className="flex min-h-12 w-full items-center justify-between px-4 text-[15px] font-medium text-black transition active:bg-black/5 dark:text-white dark:active:bg-white/10"
              >
                <span>{t.detail.shareTitle}</span>
                <QrCode className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(card);
                }}
                className="flex min-h-12 w-full items-center justify-between px-4 text-[15px] font-medium text-black transition active:bg-black/5 dark:text-white dark:active:bg-white/10"
              >
                <span>{t.detail.edit}</span>
                <Pencil className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDelete(card);
                }}
                className="flex min-h-12 w-full items-center justify-between px-4 text-[15px] font-medium text-[#ff3b30] transition active:bg-black/5 dark:text-[#ff453a] dark:active:bg-white/10"
              >
                <span>{t.detail.delete}</span>
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
