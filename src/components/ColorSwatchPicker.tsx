import { Check } from 'lucide-react';
import { CARD_COLORS } from '../lib/colors';
import { useI18n } from '../i18n';

interface ColorSwatchPickerProps {
  selectedColor: string;
  onSelectColor: (hex: string) => void;
}

export function ColorSwatchPicker({
  selectedColor,
  onSelectColor,
}: ColorSwatchPickerProps) {
  const { lang, t } = useI18n();

  return (
    <div>
      <span className="mb-2 block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
        {t.form.colorLabel}
      </span>
      <div className="grid grid-cols-6 gap-2.5">
        {CARD_COLORS.map((swatch) => {
          const active = swatch.hex.toLowerCase() === selectedColor.toLowerCase();
          return (
            <button
              key={swatch.hex}
              type="button"
              onClick={() => onSelectColor(swatch.hex)}
              aria-label={lang === 'en' ? swatch.labelEn : swatch.labelCs}
              aria-pressed={active}
              style={{ backgroundColor: swatch.hex }}
              className={`flex h-10 w-full items-center justify-center rounded-xl text-white transition ${
                active
                  ? 'scale-105 ring-2 ring-zinc-900 ring-offset-2 ring-offset-white dark:ring-white dark:ring-offset-[#2c2c2e]'
                  : 'hover:scale-105'
              }`}
            >
              {active && <Check className="h-4 w-4 stroke-[2.5]" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
