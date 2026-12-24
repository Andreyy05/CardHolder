import { useI18n } from '../i18n';

interface TagFilterBarProps {
  tags: string[];
  activeTag: string | null;
  onSelectTag: (tag: string | null) => void;
}

export function TagFilterBar({ tags, activeTag, onSelectTag }: TagFilterBarProps) {
  const { t } = useI18n();

  if (tags.length === 0) return null;

  return (
    <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
      <button
        type="button"
        onClick={() => onSelectTag(null)}
        aria-pressed={activeTag === null}
        className={`min-h-9 shrink-0 rounded-full px-3.5 text-xs font-semibold transition ${
          activeTag === null
            ? 'bg-black text-white dark:bg-white dark:text-black'
            : 'bg-white text-zinc-700 ring-1 ring-black/[0.06] hover:bg-zinc-50 dark:bg-[#1c1c1e] dark:text-zinc-300 dark:ring-white/[0.08] dark:hover:bg-[#2c2c2e]'
        }`}
      >
        {t.home.allTags}
      </button>
      {tags.map((tag) => {
        const isSelected = activeTag === tag;
        return (
          <button
            key={tag}
            type="button"
            onClick={() => onSelectTag(isSelected ? null : tag)}
            aria-pressed={isSelected}
            className={`min-h-9 shrink-0 rounded-full px-3.5 text-xs font-semibold transition ${
              isSelected
                ? 'bg-[#007aff] text-white dark:bg-[#0a84ff]'
                : 'bg-white text-zinc-700 ring-1 ring-black/[0.06] hover:bg-zinc-50 dark:bg-[#1c1c1e] dark:text-zinc-300 dark:ring-white/[0.08] dark:hover:bg-[#2c2c2e]'
            }`}
          >
            {tag}
          </button>
        );
      })}
    </div>
  );
}
