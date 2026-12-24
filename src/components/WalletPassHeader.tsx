import type { Card } from '../db';
import { BARCODE_FORMATS } from '../lib/barcode';
import { getCardInitials, getContrastingTextColor } from '../lib/colors';

interface WalletPassHeaderProps {
  card: Card;
  onPointerDown?: (e: React.PointerEvent) => void;
}

export function WalletPassHeader({ card, onPointerDown }: WalletPassHeaderProps) {
  const textColor = getContrastingTextColor(card.color);
  const isLightText = textColor === '#ffffff';
  const formatLabel =
    BARCODE_FORMATS.find((f) => f.id === card.format)?.label ?? card.format.toUpperCase();

  return (
    <div
      onPointerDown={onPointerDown}
      style={{
        touchAction: onPointerDown ? 'none' : undefined,
        backgroundColor: card.color,
        color: textColor,
        backgroundImage: isLightText
          ? 'linear-gradient(145deg, rgba(255,255,255,0.14) 0%, rgba(0,0,0,0.15) 100%)'
          : 'linear-gradient(145deg, rgba(255,255,255,0.25) 0%, rgba(0,0,0,0.06) 100%)',
      }}
      className={`${onPointerDown ? 'cursor-grab active:cursor-grabbing' : ''} px-5 py-5`}
    >
      <div className="flex items-center gap-3.5">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-base font-bold ${
            isLightText ? 'bg-white/20 text-white' : 'bg-black/10 text-zinc-900'
          }`}
        >
          {getCardInitials(card.name)}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-bold tracking-tight">{card.name}</h1>
          <p
            className={`text-xs font-semibold uppercase tracking-wider ${
              isLightText ? 'text-white/75' : 'text-zinc-900/65'
            }`}
          >
            {formatLabel}
          </p>
        </div>
      </div>

      {card.tags && card.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {card.tags.map((tag) => (
            <span
              key={tag}
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                isLightText ? 'bg-white/18 text-white' : 'bg-black/10 text-zinc-900'
              }`}
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
