import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Image as ImageIcon, Star } from 'lucide-react';
import type { Card } from '../db';
import { getCardInitials, getContrastingTextColor } from '../lib/colors';
import { triggerHaptic } from '../lib/haptics';
import { useI18n } from '../i18n';

interface CardTileProps {
  card: Card;
  layoutMode?: 'grid' | 'stack';
  stackIndex?: number;
  onSelect: (card: Card) => void;
  onToggleFavorite: (id: string) => void;
  onLongPress?: (card: Card) => void;
}

export function CardTile({
  card,
  layoutMode = 'grid',
  stackIndex = 0,
  onSelect,
  onToggleFavorite,
  onLongPress,
}: CardTileProps) {
  const { t } = useI18n();
  const textColor = getContrastingTextColor(card.color);
  const isLightText = textColor === '#ffffff';
  const initials = getCardInitials(card.name);
  const firstTag = card.tags?.[0];
  const hasPhotos = Boolean(card.frontImage || card.backImage);

  const holdTimerRef = useRef<number | null>(null);
  const startPosRef = useRef<{ x: number; y: number } | null>(null);
  const didLongPressRef = useRef(false);

  const clearHold = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!onLongPress) return;
    didLongPressRef.current = false;
    startPosRef.current = { x: e.clientX, y: e.clientY };
    clearHold();
    holdTimerRef.current = window.setTimeout(() => {
      didLongPressRef.current = true;
      triggerHaptic(18);
      onLongPress(card);
    }, 450);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!startPosRef.current) return;
    const dx = Math.abs(e.clientX - startPosRef.current.x);
    const dy = Math.abs(e.clientY - startPosRef.current.y);
    if (dx > 10 || dy > 10) {
      clearHold();
    }
  };

  const cardStyle = {
    backgroundColor: card.color,
    color: textColor,
    backgroundImage: isLightText
      ? 'linear-gradient(145deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 55%, rgba(0,0,0,0.2) 100%)'
      : 'linear-gradient(145deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 60%, rgba(0,0,0,0.08) 100%)',
  };

  const subtitle = firstTag ? (
    <span className="truncate">{firstTag}</span>
  ) : card.notes ? (
    <span className="truncate">{card.notes}</span>
  ) : (
    <span className="text-[11px] uppercase tracking-wider opacity-85">
      {card.format === 'none' ? 'Foto' : card.format}
    </span>
  );

  if (layoutMode === 'stack') {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        whileTap={{ scale: 0.985 }}
        style={{ zIndex: stackIndex + 1 }}
        className={stackIndex > 0 ? '-mt-8' : ''}
      >
        <div
          role="button"
          tabIndex={0}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={clearHold}
          onPointerCancel={clearHold}
          onContextMenu={(e) => {
            if (onLongPress) {
              e.preventDefault();
              triggerHaptic(14);
              onLongPress(card);
            }
          }}
          onClick={() => {
            if (didLongPressRef.current) {
              didLongPressRef.current = false;
              return;
            }
            triggerHaptic(8);
            onSelect(card);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelect(card);
            }
          }}
          aria-label={card.name}
          style={cardStyle}
          className="relative flex min-h-[104px] w-full cursor-pointer select-none items-start justify-between gap-3 overflow-hidden rounded-[24px] px-5 pt-4 pb-11 shadow-[0_-4px_18px_rgba(0,0,0,0.16)] ring-1 ring-white/18 transition-transform hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007aff]"
        >
          <div className="flex min-w-0 items-center gap-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-bold tracking-tight backdrop-blur-sm ${
                isLightText ? 'bg-white/20 text-white' : 'bg-black/10 text-zinc-900'
              }`}
            >
              {initials}
            </div>
            <div className="min-w-0">
              <div className="truncate text-[18px] font-bold leading-snug tracking-tight">
                {card.name}
              </div>
              <div
                className={`mt-0.5 flex items-center gap-1.5 text-xs font-medium ${
                  isLightText ? 'text-white/75' : 'text-zinc-900/70'
                }`}
              >
                {subtitle}
                {hasPhotos && <ImageIcon className="h-3.5 w-3.5 shrink-0 opacity-80" />}
              </div>
            </div>
          </div>

          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              triggerHaptic(10);
              onToggleFavorite(card.id);
            }}
            aria-label={card.favorite ? t.detail.favoriteRemove : t.detail.favoriteAdd}
            aria-pressed={card.favorite}
            className={`-mr-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition ${
              isLightText ? 'hover:bg-white/15' : 'hover:bg-black/10'
            }`}
          >
            <Star
              className={`h-5 w-5 transition-transform ${
                card.favorite ? 'scale-110 fill-current' : 'opacity-65'
              }`}
            />
          </button>
        </div>
      </motion.div>
    );
  }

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
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={clearHold}
        onPointerCancel={clearHold}
        onContextMenu={(e) => {
          if (onLongPress) {
            e.preventDefault();
            triggerHaptic(14);
            onLongPress(card);
          }
        }}
        onClick={() => {
          if (didLongPressRef.current) {
            didLongPressRef.current = false;
            return;
          }
          triggerHaptic(8);
          onSelect(card);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(card);
          }
        }}
        aria-label={card.name}
        style={cardStyle}
        className="group relative flex aspect-[1.58/1] w-full cursor-pointer select-none flex-col justify-between overflow-hidden rounded-[22px] p-4 shadow-md ring-1 ring-black/8 transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007aff] dark:ring-white/10"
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
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              triggerHaptic(10);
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
            {subtitle}
            {hasPhotos && <ImageIcon className="h-3.5 w-3.5 shrink-0 opacity-80" />}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
