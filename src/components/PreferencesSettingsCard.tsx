import { motion } from 'framer-motion';
import { Columns2, Maximize2, Square, Sun, Vibrate } from 'lucide-react';
import type { AppPreferences, GridColumns } from '../hooks/useAppPreferences';
import { triggerHaptic } from '../lib/haptics';
import { useI18n } from '../i18n';

interface PreferencesSettingsCardProps {
  prefs: AppPreferences;
  onSetAutoFullscreen: (value: boolean) => void;
  onSetWakeLock: (value: boolean) => void;
  onSetHaptics: (value: boolean) => void;
  onSetGridColumns: (cols: GridColumns) => void;
}

function IosSwitch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => {
          triggerHaptic(8);
          onChange(e.target.checked);
        }}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="relative h-[31px] w-[51px] shrink-0 rounded-full bg-zinc-300 transition-colors peer-checked:bg-[#34c759] peer-focus-visible:ring-2 peer-focus-visible:ring-[#007aff] dark:bg-zinc-600 after:absolute after:top-[2px] after:left-[2px] after:h-[27px] after:w-[27px] after:rounded-full after:bg-white after:shadow-md after:transition-transform peer-checked:after:translate-x-5"
      />
    </>
  );
}

export function PreferencesSettingsCard({
  prefs,
  onSetAutoFullscreen,
  onSetWakeLock,
  onSetHaptics,
  onSetGridColumns,
}: PreferencesSettingsCardProps) {
  const { t } = useI18n();

  const columnOptions: { value: GridColumns; label: string; icon: typeof Columns2 }[] = [
    { value: 2, label: t.settings.gridColsTwo, icon: Columns2 },
    { value: 1, label: t.settings.gridColsOne, icon: Square },
  ];

  return (
    <section>
      <h2 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        {t.settings.behaviorSection}
      </h2>
      <div className="overflow-hidden rounded-[22px] bg-white shadow-[0_1px_8px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.04] dark:bg-[#1c1c1e] dark:ring-white/[0.07]">
        <div className="divide-y divide-zinc-200/70 dark:divide-white/[0.08]">
          {/* Grid columns segmented control */}
          <div className="px-4 py-3.5">
            <span className="mb-2.5 block text-[15px] font-medium text-zinc-900 dark:text-zinc-100">
              {t.settings.gridColsLabel}
            </span>
            <div className="grid grid-cols-2 gap-1 rounded-2xl bg-black/[0.06] p-1 dark:bg-black/50">
              {columnOptions.map((opt) => {
                const Icon = opt.icon;
                const active = prefs.gridColumns === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      triggerHaptic(8);
                      onSetGridColumns(opt.value);
                    }}
                    aria-pressed={active}
                    className={`relative flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors ${
                      active
                        ? 'text-black dark:text-white'
                        : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="ios-grid-cols-segment"
                        transition={{ type: 'spring', stiffness: 520, damping: 36 }}
                        className="absolute inset-0 rounded-xl bg-white shadow-xs dark:bg-[#2c2c2e]"
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5" />
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Auto fullscreen toggle */}
          <label className="flex min-h-13 cursor-pointer items-center justify-between gap-4 px-4 py-3">
            <span className="min-w-0">
              <span className="flex items-center gap-2 text-[15px] font-medium text-zinc-900 dark:text-zinc-100">
                <Maximize2 className="h-4 w-4 shrink-0 text-[#007aff] dark:text-[#0a84ff]" />
                {t.settings.autoFullscreen}
              </span>
              <span className="mt-0.5 block text-xs text-zinc-500 dark:text-zinc-400">
                {t.settings.autoFullscreenHint}
              </span>
            </span>
            <IosSwitch checked={prefs.autoFullscreen} onChange={onSetAutoFullscreen} />
          </label>

          {/* Wake lock toggle */}
          <label className="flex min-h-13 cursor-pointer items-center justify-between gap-4 px-4 py-3">
            <span className="min-w-0">
              <span className="flex items-center gap-2 text-[15px] font-medium text-zinc-900 dark:text-zinc-100">
                <Sun className="h-4 w-4 shrink-0 text-amber-500" />
                {t.settings.wakeLockToggle}
              </span>
              <span className="mt-0.5 block text-xs text-zinc-500 dark:text-zinc-400">
                {t.settings.wakeLockHint}
              </span>
            </span>
            <IosSwitch checked={prefs.wakeLockEnabled} onChange={onSetWakeLock} />
          </label>

          {/* Haptics toggle */}
          <label className="flex min-h-13 cursor-pointer items-center justify-between gap-4 px-4 py-3">
            <span className="min-w-0">
              <span className="flex items-center gap-2 text-[15px] font-medium text-zinc-900 dark:text-zinc-100">
                <Vibrate className="h-4 w-4 shrink-0 text-emerald-500" />
                {t.settings.hapticsToggle}
              </span>
              <span className="mt-0.5 block text-xs text-zinc-500 dark:text-zinc-400">
                {t.settings.hapticsHint}
              </span>
            </span>
            <IosSwitch checked={prefs.hapticsEnabled} onChange={onSetHaptics} />
          </label>
        </div>
      </div>
    </section>
  );
}
