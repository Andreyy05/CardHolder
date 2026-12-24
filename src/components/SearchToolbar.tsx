import { ArrowDownAZ, Clock, Flame, Layers, LayoutGrid, Search, X } from 'lucide-react';
import { useI18n } from '../i18n';
import type { SortMode, ViewMode } from '../types/card';

interface SearchToolbarProps {
  query: string;
  onQueryChange: (q: string) => void;
  viewMode: ViewMode;
  onToggleViewMode: () => void;
  sortMode: SortMode;
  onCycleSortMode: () => void;
}

export function SearchToolbar({
  query,
  onQueryChange,
  viewMode,
  onToggleViewMode,
  sortMode,
  onCycleSortMode,
}: SearchToolbarProps) {
  const { t } = useI18n();

  const sortLabel =
    sortMode === 'recent'
      ? t.home.sortRecent
      : sortMode === 'frequent'
        ? t.home.sortFrequent
        : t.home.sortAlpha;

  return (
    <div className="mt-4 flex items-center gap-2">
      <search className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={t.home.searchPlaceholder}
          aria-label={t.home.searchPlaceholder}
          className="min-h-11 w-full rounded-full border-0 bg-black/[0.06] pr-9 pl-10 text-[15px] text-black outline-none transition placeholder:text-zinc-500 focus:bg-white focus:ring-2 focus:ring-[#007aff]/35 dark:bg-[#1c1c1e] dark:text-white dark:placeholder:text-zinc-500 dark:focus:bg-[#2c2c2e] dark:focus:ring-[#0a84ff]/40"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            aria-label={t.home.clearSearch}
            className="absolute top-1/2 right-1.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-zinc-400 hover:bg-black/5 hover:text-zinc-700 dark:hover:bg-white/10 dark:hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </search>

      <button
        type="button"
        onClick={onToggleViewMode}
        aria-label={viewMode === 'grid' ? t.home.viewStack : t.home.viewGrid}
        title={viewMode === 'grid' ? t.home.viewStack : t.home.viewGrid}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-black/[0.06] text-[#007aff] transition hover:bg-black/[0.1] dark:bg-[#1c1c1e] dark:text-[#0a84ff] dark:hover:bg-[#2c2c2e]"
      >
        {viewMode === 'grid' ? <Layers className="h-4 w-4" /> : <LayoutGrid className="h-4 w-4" />}
      </button>

      <button
        type="button"
        onClick={onCycleSortMode}
        aria-label={sortLabel}
        title={sortLabel}
        className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-black/[0.06] px-3.5 text-xs font-semibold text-zinc-700 transition hover:bg-black/[0.1] dark:bg-[#1c1c1e] dark:text-zinc-200 dark:hover:bg-[#2c2c2e]"
      >
        {sortMode === 'recent' ? (
          <Clock className="h-4 w-4 text-[#007aff] dark:text-[#0a84ff]" />
        ) : sortMode === 'frequent' ? (
          <Flame className="h-4 w-4 text-[#007aff] dark:text-[#0a84ff]" />
        ) : (
          <ArrowDownAZ className="h-4 w-4 text-[#007aff] dark:text-[#0a84ff]" />
        )}
        <span className="hidden sm:inline">{sortLabel}</span>
      </button>
    </div>
  );
}
