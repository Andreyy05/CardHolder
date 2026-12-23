import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { AnimatePresence } from 'framer-motion';
import {
  addCard,
  db,
  deleteCard,
  getMetaValue,
  importCardsToDb,
  markCardUsed,
  requestPersistentStorage,
  toggleFavorite,
  updateCard,
  type Card,
  type NewCardInput,
  type PersistStatus,
} from './db';
import {
  EVER_BACKED_UP_STORAGE_KEY,
  LAST_BACKUP_STORAGE_KEY,
  evaluateBackupStatus,
  exportBackupFile,
  parseBackupJson,
  readBackupMetaFromLocalStorage,
} from './lib/backup';
import { useInstallPrompt } from './hooks/useInstallPrompt';
import { useTheme } from './hooks/useTheme';
import { interpolate, useI18n } from './i18n';
import { BottomNav, type ActiveTab } from './components/BottomNav';
import { CardFormModal } from './components/CardFormModal';
import { HomePage } from './pages/HomePage';
import { CardDetailPage } from './pages/CardDetailPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  const { t } = useI18n();
  const { theme, setTheme } = useTheme();
  const { showSafariBanner, dismissSafariBanner } = useInstallPrompt();

  const cards = useLiveQuery(() => db.cards.toArray(), [], [] as Card[]);

  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [persistStatus, setPersistStatus] = useState<PersistStatus>('unsupported');
  const [backupMeta, setBackupMeta] = useState(() => readBackupMetaFromLocalStorage());
  const [toast, setToast] = useState<string | null>(null);
  const [pendingImportCards, setPendingImportCards] = useState<Card[] | null>(null);

  const importInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  // Request persistent storage on startup (critical on iOS Safari) and sync backup metadata
  useEffect(() => {
    void requestPersistentStorage().then(setPersistStatus);
    void (async () => {
      try {
        const localMeta = readBackupMetaFromLocalStorage();
        const dbLast = await getMetaValue(LAST_BACKUP_STORAGE_KEY);
        const dbEver = await getMetaValue(EVER_BACKED_UP_STORAGE_KEY);
        const dbTs = dbLast ? Number(dbLast) : null;
        const mergedLast = localMeta.lastBackupAt ?? (dbTs && Number.isFinite(dbTs) ? dbTs : null);
        const mergedEver = localMeta.hasEverBackedUp || dbEver === '1' || mergedLast !== null;
        setBackupMeta({ lastBackupAt: mergedLast, hasEverBackedUp: mergedEver });
      } catch {}
    })();
  }, []);

  const selectedCard = useMemo(
    () => (selectedCardId ? cards.find((c) => c.id === selectedCardId) ?? null : null),
    [cards, selectedCardId]
  );

  const backupStatus = useMemo(
    () => evaluateBackupStatus(cards.length, backupMeta.lastBackupAt, backupMeta.hasEverBackedUp),
    [cards.length, backupMeta]
  );

  const handleOpenAdd = useCallback(() => {
    setEditingCard(null);
    setFormOpen(true);
  }, []);

  const handleOpenEdit = useCallback((card: Card) => {
    setEditingCard(card);
    setFormOpen(true);
  }, []);

  const handleSaveCard = useCallback(
    async (input: NewCardInput) => {
      if (editingCard) {
        await updateCard(editingCard.id, input);
      } else {
        await addCard(input);
      }
    },
    [editingCard]
  );

  const handleDeleteCard = useCallback(async (id: string) => {
    await deleteCard(id);
    setSelectedCardId(null);
  }, []);

  const handleToggleFavorite = useCallback((id: string) => {
    void toggleFavorite(id);
  }, []);

  const handleMarkUsed = useCallback((id: string) => {
    void markCardUsed(id);
  }, []);

  const handleExportBackup = useCallback(async () => {
    if (cards.length === 0) return;
    const outcome = await exportBackupFile(cards, `${t.appName} – záloha`);
    if (outcome === 'cancelled') return;
    setBackupMeta({ lastBackupAt: Date.now(), hasEverBackedUp: true });
    showToast(outcome === 'shared' ? t.backup.exportShared : t.backup.exportDownloaded);
  }, [cards, showToast, t]);

  const handleTriggerImport = useCallback(() => {
    importInputRef.current?.click();
  }, []);

  const handleImportFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const text = await file.text();
    const parsed = parseBackupJson(text);
    if (!parsed.ok) {
      const msg =
        parsed.errorCode === 'invalid_json'
          ? t.backup.importErrorInvalidJson
          : parsed.errorCode === 'invalid_structure'
            ? t.backup.importErrorStructure
            : t.backup.importErrorNoCards;
      showToast(msg);
      return;
    }

    if (cards.length === 0) {
      const count = await importCardsToDb(parsed.cards, 'merge');
      showToast(interpolate(t.backup.importSuccess, { count }));
    } else {
      setPendingImportCards(parsed.cards);
    }
  };

  const handleCompleteImport = async (mode: 'merge' | 'replace') => {
    if (!pendingImportCards) return;
    const toImport = pendingImportCards;
    setPendingImportCards(null);
    const count = await importCardsToDb(toImport, mode);
    showToast(interpolate(t.backup.importSuccess, { count }));
  };

  return (
    <div className="min-h-dvh bg-[#f5f4f0] text-zinc-900 dark:bg-[#0b0b0d] dark:text-zinc-100">
      <main>
        {activeTab === 'home' ? (
          <HomePage
            cards={cards}
            backupStatus={backupStatus}
            showSafariBanner={showSafariBanner}
            onDismissSafariBanner={dismissSafariBanner}
            onSelectCard={(card) => setSelectedCardId(card.id)}
            onToggleFavorite={handleToggleFavorite}
            onAddCard={handleOpenAdd}
            onExportBackup={handleExportBackup}
            onImportBackup={handleTriggerImport}
          />
        ) : (
          <SettingsPage
            theme={theme}
            onSetTheme={setTheme}
            persistStatus={persistStatus}
            lastBackupAt={backupMeta.lastBackupAt}
            cardCount={cards.length}
            onExportBackup={handleExportBackup}
            onImportBackup={handleTriggerImport}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onAddCard={handleOpenAdd}
      />

      <AnimatePresence>
        {selectedCard && (
          <CardDetailPage
            key={selectedCard.id}
            card={selectedCard}
            onBack={() => setSelectedCardId(null)}
            onEdit={handleOpenEdit}
            onDelete={handleDeleteCard}
            onToggleFavorite={handleToggleFavorite}
            onMarkUsed={handleMarkUsed}
          />
        )}
      </AnimatePresence>

      <CardFormModal
        open={formOpen}
        initialCard={editingCard}
        onSave={handleSaveCard}
        onClose={() => setFormOpen(false)}
      />

      {/* Import merge vs replace prompt */}
      {pendingImportCards && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="import-mode-title"
            className="w-full max-w-sm rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
          >
            <h2 id="import-mode-title" className="text-lg font-semibold">
              {t.backup.importModeTitle}
            </h2>
            <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
              {interpolate(t.backup.importModeBody, { count: pendingImportCards.length })}
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => void handleCompleteImport('merge')}
                className="min-h-12 w-full rounded-2xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                {t.backup.importMerge}
              </button>
              <button
                type="button"
                onClick={() => void handleCompleteImport('replace')}
                className="min-h-12 w-full rounded-2xl border border-red-300 bg-red-50 px-4 text-sm font-semibold text-red-700 transition hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
              >
                {t.backup.importReplace}
              </button>
              <button
                type="button"
                onClick={() => setPendingImportCards(null)}
                className="min-h-11 w-full rounded-2xl px-4 text-sm font-semibold text-zinc-500 transition hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                {t.detail.cancel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden JSON import input */}
      <input
        ref={importInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleImportFileChange}
        className="hidden"
      />

      {/* Toast notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xl dark:bg-zinc-100 dark:text-zinc-950"
          style={{ top: 'max(1rem, env(safe-area-inset-top, 0px))' }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
export default App;
