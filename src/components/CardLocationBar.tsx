import { MapPin } from 'lucide-react';
import { triggerHaptic } from '../lib/haptics';
import { interpolate, useI18n } from '../i18n';

interface CardLocationBarProps {
  locationCount: number;
  pinning: boolean;
  onPinHere: () => void;
  onForget: () => void;
}

export function CardLocationBar({
  locationCount,
  pinning,
  onPinHere,
  onForget,
}: CardLocationBarProps) {
  const { t } = useI18n();
  const geoSupported = typeof navigator !== 'undefined' && 'geolocation' in navigator;

  if (!geoSupported && locationCount === 0) return null;

  const label =
    locationCount === 0
      ? t.detail.locationEmpty
      : locationCount === 1
        ? t.detail.locationCountOne
        : interpolate(t.detail.locationCount, { count: locationCount });

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 bg-zinc-50 px-5 py-3 text-xs dark:border-white/[0.08] dark:bg-[#1c1c1e]">
      <span className="flex items-center gap-1.5 font-medium text-zinc-600 dark:text-zinc-300">
        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#007aff] dark:text-[#0a84ff]" />
        {label}
      </span>
      <div className="flex items-center gap-2">
        {geoSupported && (
          <button
            type="button"
            disabled={pinning}
            onClick={() => {
              triggerHaptic(10);
              onPinHere();
            }}
            className="rounded-full bg-[#007aff]/12 px-3 py-1.5 font-semibold text-[#007aff] transition hover:bg-[#007aff]/20 disabled:opacity-50 dark:bg-[#0a84ff]/20 dark:text-[#0a84ff]"
          >
            {pinning ? t.detail.locationPinning : t.detail.locationPinHere}
          </button>
        )}
        {locationCount > 0 && (
          <button
            type="button"
            onClick={() => {
              triggerHaptic(8);
              onForget();
            }}
            className="rounded-full bg-red-500/10 px-3 py-1.5 font-semibold text-[#ff3b30] transition hover:bg-red-500/20 dark:text-[#ff453a]"
          >
            {t.detail.locationForget}
          </button>
        )}
      </div>
    </div>
  );
}
