import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import type { Card } from '../db';
import { getCardInitials, getContrastingTextColor } from '../lib/colors';
import type { NearbyCard } from '../lib/geo';
import { interpolate, useI18n } from '../i18n';

interface NearbyCardsSectionProps {
  nearby: NearbyCard[];
  onSelectCard: (card: Card) => void;
}

const MAX_SHOWN = 3;

function formatDistance(meters: number): string {
  if (meters < 1000) return String(Math.max(10, Math.round(meters / 10) * 10));
  return (meters / 1000).toFixed(1);
}

export function NearbyCardsSection({ nearby, onSelectCard }: NearbyCardsSectionProps) {
  const { t } = useI18n();
  if (nearby.length === 0) return null;

  return (
    <section aria-labelledby="nearby-heading" className="mt-5">
      <h2
        id="nearby-heading"
        className="mb-2.5 flex items-center gap-1.5 px-1 text-xs font-semibold uppercase tracking-wider text-[#007aff] dark:text-[#0a84ff]"
      >
        <MapPin className="h-3.5 w-3.5" />
        {t.home.nearby}
      </h2>
      <div className="space-y-2.5">
        {nearby.slice(0, MAX_SHOWN).map(({ card, distance }) => {
          const textColor = getContrastingTextColor(card.color);
          const distanceLabel =
            distance < 1000
              ? interpolate(t.home.nearbyMeters, { distance: formatDistance(distance) })
              : interpolate(t.home.nearbyKilometers, { distance: formatDistance(distance) });
          return (
            <motion.button
              key={card.id}
              type="button"
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectCard(card)}
              aria-label={`${card.name}, ${distanceLabel}`}
              className="flex min-h-[72px] w-full items-center gap-3.5 rounded-[22px] px-4 py-3 text-left shadow-[0_6px_20px_rgba(0,0,0,0.12)]"
              style={{ backgroundColor: card.color, color: textColor }}
            >
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[15px] font-bold"
                style={{
                  backgroundColor: textColor === '#ffffff' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)',
                }}
                aria-hidden="true"
              >
                {getCardInitials(card.name)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[17px] font-semibold">{card.name}</span>
                <span className="block text-[13px] opacity-80">{distanceLabel}</span>
              </span>
              <span className="shrink-0 rounded-full bg-white/90 px-3 py-1.5 text-[13px] font-semibold text-black">
                {t.home.nearbyShow}
              </span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
