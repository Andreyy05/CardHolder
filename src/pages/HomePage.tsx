import { useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import type { Card } from '../db';
import type { GridColumns } from '../hooks/useAppPreferences';
import { useViewMode } from '../hooks/useViewMode';
import type { BackupReminderState } from '../lib/backup';
import type { NearbyCard } from '../lib/geo';
import { triggerHaptic } from '../lib/haptics';
import { interpolate, useI18n } from '../i18n';
import type { SortMode } from '../types/card';
import { BackupBanner } from '../components/BackupBanner';
import { CardContextMenu } from '../components/CardContextMenu';
import { CardTile } from '../components/CardTile';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyWalletState } from '../components/EmptyWalletState';
import { NearbyCardsSection } from '../components/NearbyCardsSection';
import { SafariInstallBanner } from '../components/SafariInstallBanner';
import { SearchToolbar } from '../components/SearchToolbar';
import { ShareCardModal } from '../components/ShareCardModal';
import { TagFilterBar } from '../components/TagFilterBar';

interface HomePageProps {
  cards: Card[] | undefined;
  nearbyCards: NearbyCard[];
  gridColumns: GridColumns;
  backupStatus: BackupReminderState;
  showSafariBanner: boolean;
  onDismissSafariBanner: () => void;
  onSelectCard: (card: Card) => void;
  onEditCard: (card: Card) => void;
  onDeleteCard: (id: string) => Promise<void>;
  onToggleFavorite: (id: string) => void;
  onAddCard: () => void;
  onExportBackup: () => void;
  onImportBackup: () => void;
}

export function HomePage({
  cards,
  nearbyCards,
  gridColumns,
  backupStatus,
  showSafariBanner,
  onDismissSafariBanner,
  onSelectCard,
  onEditCard,
  onDeleteCard,
  onToggleFavorite,
  onAddCard,
  onExportBackup,
  onImportBackup,
}: HomePageProps) {
  const { lang, t } = useI18n();
  const { viewMode, toggleViewMode } = useViewMode();

  const [query, setQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [contextCard, setContextCard] = useState<Card | null>(null);
  const [shareCard, setShareCard] = useState<Card | null>(null);
  const [deleteTargetCard, setDeleteTargetCard] = useState<Card | null>(null);

  const loadedCards = cards ?? [];
  const isLoading = cards === undefined;

  const cycleSortMode = () => {
    triggerHaptic(8);
    setSortMode((m) => (m === 'recent' ? 'frequent' : m === 'frequent' ? 'alpha' : 'recent'));
  };

  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    for (const card of loadedCards) {
      if (card.tags) {
        for (const tag of card.tags) tagSet.add(tag);
      }
    }
    return Array.from(tagSet).sort((a, b) =>
      a.localeCompare(b, lang === 'en' ? 'en' : 'cs', { sensitivity: 'base' })
    );
  }, [loadedCards, lang]);

  const activeTag = selectedTag && availableTags.includes(selectedTag) ? selectedTag : null;

  const { favoriteCards, otherCards, totalFiltered } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = loadedCards.filter((c) => {
      if (activeTag && !(c.tags?.includes(activeTag) ?? false)) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.number.toLowerCase().includes(q) ||
        (c.notes?.toLowerCase().includes(q) ?? false) ||
        (c.tags?.some((tag) => tag.toLowerCase().includes(q)) ?? false)
      );
    });

    const sorter = (a: Card, b: Card) => {
      if (sortMode === 'alpha') {
        return a.name.localeCompare(b.name, lang === 'en' ? 'en' : 'cs', {
          sensitivity: 'base',
        });
      }
      if (sortMode === 'frequent') {
        const diff = (b.usageCount ?? 0) - (a.usageCount ?? 0);
        if (diff !== 0) return diff;
      }
      return b.lastUsedAt - a.lastUsedAt || b.createdAt - a.createdAt;
    };

    const favs = filtered.filter((c) => c.favorite).sort(sorter);
    const rest = filtered.filter((c) => !c.favorite).sort(sorter);
    return { favoriteCards: favs, otherCards: rest, totalFiltered: filtered.length };
  }, [loadedCards, query, activeTag, sortMode, lang]);

  const renderCardList = (list: Card[]) => {
    if (viewMode === 'stack') {
      return (
        <div className="mx-auto flex max-w-md flex-col pt-1">
          <AnimatePresence mode="popLayout">
            {list.map((card, index) => (
              <CardTile
                key={card.id}
                card={card}
                layoutMode="stack"
                stackIndex={index}
                onSelect={onSelectCard}
                onToggleFavorite={onToggleFavorite}
                onLongPress={setContextCard}
              />
            ))}
          </AnimatePresence>
        </div>
      );
    }

    return (
      <div
        className={
          gridColumns === 1
            ? 'grid grid-cols-1 gap-3 sm:grid-cols-2'
            : 'grid grid-cols-2 gap-3 sm:grid-cols-3'
        }
      >
        <AnimatePresence mode="popLayout">
          {list.map((card) => (
            <CardTile
              key={card.id}
              card={card}
              layoutMode="grid"
              onSelect={onSelectCard}
              onToggleFavorite={onToggleFavorite}
              onLongPress={setContextCard}
            />
          ))}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div className="pt-safe mx-auto max-w-2xl px-4 pb-32">
      <header className="mb-5 flex items-end justify-between gap-3 pt-3">
        <div>
          <h1 className="text-[34px] leading-tight font-bold tracking-[-0.03em] text-black dark:text-white">
            {t.appName}
          </h1>
          <p className="mt-0.5 text-[15px] text-zinc-500 dark:text-zinc-400">
            {t.appSubtitle}
          </p>
        </div>
        {loadedCards.length > 0 && (
          <span className="tabular-nums mb-1 rounded-full bg-black/[0.06] px-3 py-1 text-xs font-semibold text-zinc-600 dark:bg-white/[0.1] dark:text-zinc-300">
            {loadedCards.length}
          </span>
        )}
      </header>

      {!isLoading && (
        <div className="space-y-3">
          <SafariInstallBanner
            visible={showSafariBanner}
            onDismiss={onDismissSafariBanner}
          />
          <BackupBanner
            status={backupStatus}
            onExportNow={onExportBackup}
            onImportNow={onImportBackup}
          />
        </div>
      )}

      {isLoading ? null : loadedCards.length === 0 ? (
        <EmptyWalletState onAddCard={onAddCard} />
      ) : (
        <>
          <NearbyCardsSection nearby={nearbyCards} onSelectCard={onSelectCard} />

          <SearchToolbar
            query={query}
            onQueryChange={setQuery}
            viewMode={viewMode}
            onToggleViewMode={toggleViewMode}
            sortMode={sortMode}
            onCycleSortMode={cycleSortMode}
          />

          <TagFilterBar
            tags={availableTags}
            activeTag={activeTag}
            onSelectTag={setSelectedTag}
          />

          {totalFiltered === 0 ? (
            <p className="mt-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
              {t.home.noSearchResults}
            </p>
          ) : (
            <div className="mt-5 space-y-6">
              {favoriteCards.length > 0 && (
                <section aria-labelledby="favorites-heading">
                  <h2
                    id="favorites-heading"
                    className="mb-2.5 px-1 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
                  >
                    {t.home.favorites}
                  </h2>
                  {renderCardList(favoriteCards)}
                </section>
              )}

              {otherCards.length > 0 && (
                <section aria-labelledby="all-cards-heading">
                  {favoriteCards.length > 0 && (
                    <h2
                      id="all-cards-heading"
                      className="mb-2.5 px-1 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
                    >
                      {t.home.allCards}
                    </h2>
                  )}
                  {renderCardList(otherCards)}
                </section>
              )}
            </div>
          )}
        </>
      )}

      <CardContextMenu
        card={contextCard}
        onClose={() => setContextCard(null)}
        onOpen={onSelectCard}
        onToggleFavorite={onToggleFavorite}
        onShare={setShareCard}
        onEdit={onEditCard}
        onDelete={setDeleteTargetCard}
      />

      <ShareCardModal card={shareCard} onClose={() => setShareCard(null)} />

      <ConfirmDialog
        open={Boolean(deleteTargetCard)}
        title={t.detail.deleteConfirmTitle}
        body={
          deleteTargetCard
            ? interpolate(t.detail.deleteConfirmBody, { name: deleteTargetCard.name })
            : ''
        }
        cancelLabel={t.detail.cancel}
        confirmLabel={t.detail.confirmDelete}
        destructive
        onCancel={() => setDeleteTargetCard(null)}
        onConfirm={async () => {
          if (!deleteTargetCard) return;
          const id = deleteTargetCard.id;
          setDeleteTargetCard(null);
          await onDeleteCard(id);
        }}
      />
    </div>
  );
}
