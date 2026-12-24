import { motion } from 'framer-motion';
import { Globe } from 'lucide-react';
import { useI18n, type Language } from '../i18n';

export function LanguageSegmentedControl() {
  const { lang, setLang, t } = useI18n();

  const langOptions: { value: Language; label: string }[] = [
    { value: 'cs', label: t.settings.langCs },
    { value: 'en', label: t.settings.langEn },
  ];

  return (
    <section>
      <h2 className="mb-2 flex items-center gap-1.5 px-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        <Globe className="h-3.5 w-3.5" />
        {t.settings.language}
      </h2>
      <div className="rounded-[22px] bg-white p-3.5 shadow-[0_1px_8px_rgba(0,0,0,0.03)] ring-1 ring-black/[0.04] dark:bg-[#1c1c1e] dark:ring-white/[0.07]">
        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-black/[0.06] p-1 dark:bg-black/50">
          {langOptions.map((opt) => {
            const active = lang === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setLang(opt.value)}
                aria-pressed={active}
                className={`relative min-h-11 rounded-xl px-4 text-sm font-semibold transition-colors ${
                  active
                    ? 'text-black dark:text-white'
                    : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="ios-lang-segment"
                    transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-xs dark:bg-[#2c2c2e]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
