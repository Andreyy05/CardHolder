import { useState } from 'react';
import { MapPin } from 'lucide-react';
import type { LocationStatus } from '../hooks/useNearbyCards';
import { triggerHaptic } from '../lib/haptics';
import { interpolate, useI18n } from '../i18n';
import { ConfirmDialog } from './ConfirmDialog';

interface LocationSettingsCardProps {
  enabled: boolean;
  status: LocationStatus;
  savedPlacesCount: number;
  onSetEnabled: (enabled: boolean) => void;
  onClearPlaces: () => void;
}

export function LocationSettingsCard({
  enabled,
  status,
  savedPlacesCount,
  onSetEnabled,
  onClearPlaces,
}: LocationSettingsCardProps) {
  const { t } = useI18n();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const geoSupported = typeof navigator !== 'undefined' && 'geolocation' in navigator;

  const statusMessage =
    status === 'denied'
      ? t.settings.locationDenied
      : enabled && status === 'unavailable'
        ? t.settings.locationUnavailable
        : null;

  return (
    <section>
      <h2 className="mb-2 flex items-center gap-1.5 px-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        <MapPin className="h-3.5 w-3.5" />
        {t.settings.locationSection}
      </h2>
      <div className="overflow-hidden rounded-[22px] bg-white shadow-[0_1px_8px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.04] dark:bg-[#1c1c1e] dark:ring-white/[0.07]">
        <div className="divide-y divide-zinc-200/70 dark:divide-white/[0.08]">
          <label className="flex min-h-13 cursor-pointer items-center justify-between gap-4 px-4 py-3">
            <span className="text-[15px] font-medium text-zinc-900 dark:text-zinc-100">
              {t.settings.locationToggle}
            </span>
            <input
              type="checkbox"
              role="switch"
              checked={enabled}
              disabled={!geoSupported || status === 'locating'}
              onChange={(e) => {
                triggerHaptic(8);
                onSetEnabled(e.target.checked);
              }}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="relative h-[31px] w-[51px] shrink-0 rounded-full bg-zinc-300 transition-colors peer-checked:bg-[#34c759] peer-focus-visible:ring-2 peer-focus-visible:ring-[#007aff] peer-disabled:opacity-50 dark:bg-zinc-600 after:absolute after:top-[2px] after:left-[2px] after:h-[27px] after:w-[27px] after:rounded-full after:bg-white after:shadow-md after:transition-transform peer-checked:after:translate-x-5"
            />
          </label>

          {statusMessage && (
            <p role="status" className="px-4 py-3 text-[13px] font-medium text-[#ff3b30] dark:text-[#ff453a]">
              {statusMessage}
            </p>
          )}

          {enabled && (
            <>
              <div className="flex items-center justify-between gap-4 px-4 py-3.5 text-[13px]">
                <span className="text-zinc-500 dark:text-zinc-400">{t.settings.locationSavedPlaces}</span>
                <span className="tabular-nums font-medium text-zinc-900 dark:text-zinc-200">
                  {savedPlacesCount}
                </span>
              </div>
              <button
                type="button"
                disabled={savedPlacesCount === 0}
                onClick={() => setConfirmOpen(true)}
                className="flex min-h-13 w-full items-center px-4 text-left text-[15px] font-medium text-[#ff3b30] transition active:bg-zinc-100 disabled:opacity-40 dark:text-[#ff453a] dark:active:bg-white/5"
              >
                {t.settings.locationClear}
              </button>
            </>
          )}
        </div>
      </div>
      <p className="mt-2 px-3 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
        {geoSupported ? t.settings.locationHint : t.settings.locationUnsupported}
      </p>

      <ConfirmDialog
        open={confirmOpen}
        title={t.settings.locationClearTitle}
        body={interpolate(t.settings.locationClearBody, { count: savedPlacesCount })}
        cancelLabel={t.detail.cancel}
        confirmLabel={t.settings.locationClearConfirm}
        destructive
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          onClearPlaces();
        }}
      />
    </section>
  );
}
