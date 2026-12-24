import { motion } from 'framer-motion';
import { Monitor, Moon, Sun } from 'lucide-react';
import type { ThemePreference } from '../hooks/useTheme';
import { useI18n } from '../i18n';

interface ThemeSegmentedControlProps {
  theme: ThemePreference;
  onSetTheme: (theme: ThemePreference) => void;
}

export function ThemeSegmentedControl({ theme, onSetTheme }: ThemeSegmentedControlProps) {
  const { t } = useI18n();

  const themeOptions: { value: ThemePreference; label: string; icon: typeof Monitor }[] = [
    { value: 'system', label: t.settings.themeSystem, icon: Monitor },
    { value: 'light', label: t.settings.themeLight, icon: Sun },
    { value: 'dark', label: t.settings.themeDark, icon: Moon },
  ];

  return (
    <section>
      <h2 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        {t.settings.appearance}
      </h2>
      <div className="rounded-[22px] bg-white p-3.5 shadow-[0_1px_8px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.04] dark:bg-[#1c1c1e] dark:ring-white/[0.07]">
        <div className="grid grid-cols-3 gap-1 rounded-2xl bg-black/[0.06] p-1 dark:bg-black/50">
          {themeOptions.map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onSetTheme(opt.value)}
                aria-pressed={active}
                className={`relative flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'text-black dark:text-white'
                    : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="ios-theme-segment"
                    transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-xs dark:bg-[#2c2c2e]"
                    aria-hidden="true"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
