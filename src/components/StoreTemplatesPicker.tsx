import { CZECH_STORE_TEMPLATES, type StoreTemplate } from '../lib/stores';
import { useI18n } from '../i18n';

interface StoreTemplatesPickerProps {
  query: string;
  onQueryChange: (q: string) => void;
  selectedName: string;
  selectedColor: string;
  onSelectTemplate: (tpl: StoreTemplate) => void;
}

export function StoreTemplatesPicker({
  query,
  onQueryChange,
  selectedName,
  selectedColor,
  onSelectTemplate,
}: StoreTemplatesPickerProps) {
  const { t } = useI18n();
  const q = query.trim().toLowerCase();

  const filtered = CZECH_STORE_TEMPLATES.filter((tpl) => {
    if (!q) return true;
    return (
      tpl.name.toLowerCase().includes(q) || tpl.defaultTag.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          {t.form.templatesLabel}
        </span>
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={t.form.templatesSearch}
          aria-label={t.form.templatesSearch}
          className="h-9 w-40 rounded-full border border-zinc-200 bg-white px-3 text-base text-zinc-900 outline-none focus:border-[#007aff] dark:border-zinc-700 dark:bg-[#2c2c2e] dark:text-zinc-100 sm:h-8 sm:w-36 sm:text-xs"
        />
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {filtered.map((tpl) => {
          const selected = selectedName === tpl.name && selectedColor === tpl.color;
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onSelectTemplate(tpl)}
              className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-3.5 text-xs font-semibold transition ${
                selected
                  ? 'border-[#007aff] bg-[#007aff]/10 text-[#007aff] dark:border-[#0a84ff] dark:bg-[#0a84ff]/20 dark:text-[#0a84ff]'
                  : 'border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-[#2c2c2e] dark:text-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              <span
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: tpl.color }}
                aria-hidden="true"
              />
              {tpl.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
