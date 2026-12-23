import { motion } from 'framer-motion';
import { Image as ImageIcon, Star } from 'lucide-react';
import type { Card } from '../db';
import { getCardInitials, getContrastingTextColor } from '../lib/colors';
import { useI18n } from '../i18n';

interface CardTileProps {
  card: Card;
  onSelect: (card: Card) => void;
  onToggleFavorite: (id: string) => void;
}

export function CardTile({ card, onSelect, onToggleFavorite }: CardTileProps) {
  const { t } = useI18n();
  const textColor = getContrastingTextColor(card.color);
  const isLightText = textColor === '#ffffff';
  const initials = getCardInitials(card.name);
  const firstTag = card.tags?.[0];
  const hasPhotos = Boolean(card.frontImage || card.backImage);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      whileTap={{ scale: 0.97 }}
      className="relative"
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(card)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(card);
          }
        }}
        aria-label={card.name}
        style={{
          backgroundColor: card.color,
          color: textColor,
          backgroundImage: isLightText
            ? 'linear-gradient(145deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 55%, rgba(0,0,0,0.18) 100%)'
            : 'linear-gradient(145deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 60%, rgba(0,0,0,0.08) 100%)',
        }}
        className="group relative flex aspect-[1.58/1] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-[22px] p-4 shadow-md ring-1 ring-black/8 transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:ring-white/10"
      >
        <div className="flex items-start justify-between gap-2">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-2xl text-sm font-bold tracking-tight backdrop-blur-sm ${
              isLightText ? 'bg-white/20 text-white' : 'bg-black/10 text-zinc-900'
            }`}
          >
            {initials}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(card.id);
            }}
            aria-label={card.favorite ? t.detail.favoriteRemove : t.detail.favoriteAdd}
            aria-pressed={card.favorite}
            className={`-mr-1 -mt-1 flex h-10 w-10 items-center justify-center rounded-full transition ${
              isLightText
                ? 'hover:bg-white/15 focus-visible:ring-white'
                : 'hover:bg-black/10 focus-visible:ring-zinc-900'
            }`}
          >
            <Star
              className={`h-5 w-5 transition-transform ${
                card.favorite ? 'scale-110 fill-current' : 'opacity-65'
              }`}
            />
          </button>
        </div>

        <div className="mt-auto">
          <div className="truncate text-[17px] font-semibold leading-snug tracking-tight">
            {card.name}
          </div>
          <div
            className={`mt-0.5 flex items-center gap-1.5 text-xs font-medium ${
              isLightText ? 'text-white/75' : 'text-zinc-900/70'
            }`}
          >
            {firstTag ? (
              <span className="truncate">{firstTag}</span>
            ) : card.notes ? (
              <span className="truncate">{card.notes}</span>
            ) : (
              <span className="text-[11px] uppercase tracking-wider opacity-85">
                {card.format === 'none' ? 'Foto' : card.format}
              </span>
            )}
            {hasPhotos && <ImageIcon className="h-3.5 w-3.5 shrink-0 opacity-80" />}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
