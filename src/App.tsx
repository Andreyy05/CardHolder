import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { AnimatePresence } from 'framer-motion';
import {
  addCard,
  clearAllCardLocations,
  clearCardLocations,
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
import { preloadBarcodeRenderer } from './lib/barcode';
import { extractSharedCardFromSearch, type SharedCardData } from './lib/shareCard';
import { useAppPreferences } from './hooks/useAppPreferences';
import { useInstallPrompt } from './hooks/useInstallPrompt';
import { useNearbyCards } from './hooks/useNearbyCards';
import { useTheme } from './hooks/useTheme';
import { interpolate, useI18n } from './i18n';
import { BottomNav, type ActiveTab } from './components/BottomNav';
import { CardFormModal } from './components/CardFormModal';
import { ImportModeDialog } from './components/ImportModeDialog';
import { ToastBanner } from './components/ToastBanner';
import { HomePage } from './pages/HomePage';
import { CardDetailPage } from './pages/CardDetailPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  const { t } = useI18n();
  const { theme, setTheme } = useTheme();
  const { showSafariBanner, dismissSafariBanner } = useInstallPrompt();
  const {
    prefs,
    setAutoFullscreen,
    setWakeLockEnabled,
    setHapticsEnabled,
    setGridColumns,
  } = useAppPreferences();

  const cards = useLiveQuery(() => db.cards.toArray(), []);
  const loadedCards = cards ?? [];
  const nearby = useNearbyCards(cards);
  const { rememberCardHere } = nearby;

  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [prefillSharedCard, setPrefillSharedCard] = useState<SharedCardData | null>(null);
  const [autoStartScanner, setAutoStartScanner] = useState(false);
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

    const sharedFromUrl = extractSharedCardFromSearch(window.location.search);
    if (sharedFromUrl) {
      window.history.replaceState({}, '', window.location.pathname + window.location.hash);
      setEditingCard(null);
      setAutoStartScanner(false);
      setPrefillSharedCard(sharedFromUrl);
      setFormOpen(true);
      return;
    }

    const action = new URLSearchParams(window.location.search).get('action');
    if (action === 'scan') {
      window.history.replaceState({}, '', window.location.pathname + window.location.hash);
      setEditingCard(null);
      setPrefillSharedCard(null);
      setAutoStartScanner(true);
      setFormOpen(true);
    }

    // Přednačtení generátoru kódů na pozadí, aby první otevření karty bylo okamžité.
    const idleTimer = window.setTimeout(() => {
      preloadBarcodeRenderer();
    }, 800);
    return () => window.clearTimeout(idleTimer);
  }, []);

  const selectedCard = useMemo(
    () => (selectedCardId ? loadedCards.find((c) => c.id === selectedCardId) ?? null : null),
    [loadedCards, selectedCardId]
  );

  const backupStatus = useMemo(
    () =>
      cards === undefined
        ? { kind: 'ok' as const, daysSinceBackup: null }
        : evaluateBackupStatus(cards.length, backupMeta.lastBackupAt, backupMeta.hasEverBackedUp),
    [cards, backupMeta]
  );

  const handleOpenAdd = useCallback(() => {
    setEditingCard(null);
    setPrefillSharedCard(null);
    setAutoStartScanner(false);
    setFormOpen(true);
  }, []);

  const handleQuickScanCard = useCallback(() => {
    setEditingCard(null);
    setPrefillSharedCard(null);
    setAutoStartScanner(true);
    setFormOpen(true);
  }, []);

  const handleOpenEdit = useCallback((card: Card) => {
    setEditingCard(card);
    setPrefillSharedCard(null);
    setAutoStartScanner(false);
    setFormOpen(true);
  }, []);

  const handleSaveCard = useCallback(
    async (input: NewCardInput) => {
      if (editingCard) {
        await updateCard(editingCard.id, input);
      } else {
        const created = await addCard(input);
        void rememberCardHere(created.id);
      }
    },
    [editingCard, rememberCardHere]
  );

  const handleDeleteCard = useCallback(async (id: string) => {
    await deleteCard(id);
    setSelectedCardId((prev) => (prev === id ? null : prev));
  }, []);

  const handleToggleFavorite = useCallback((id: string) => {
    void toggleFavorite(id);
  }, []);

  const handleMarkUsed = useCallback((id: string) => {
    void markCardUsed(id);
    void rememberCardHere(id);
  }, [rememberCardHere]);

  const handleSetLocationEnabled = useCallback(
    async (enabled: boolean) => {
      const result = await nearby.setEnabled(enabled);
      if (result === 'denied') showToast(t.settings.locationDenied);
    },
    [nearby, showToast, t]
  );

  const handleClearPlaces = useCallback(async () => {
    await clearAllCardLocations();
    showToast(t.settings.locationCleared);
  }, [showToast, t]);

  const handlePinCardLocation = useCallback(
    async (id: string) => {
      const result = await rememberCardHere(id, true);
      showToast(
        result === 'saved'
          ? t.detail.locationPinned
          : result === 'denied'
            ? t.settings.locationDenied
            : t.settings.locationUnavailable
      );
    },
    [rememberCardHere, showToast, t]
  );

  const handleClearSingleCardLocations = useCallback(
    async (id: string) => {
      await clearCardLocations(id);
      showToast(t.detail.locationCleared);
    },
    [showToast, t]
  );

  const handleExportBackup = useCallback(async () => {
    if (loadedCards.length === 0) return;
    const outcome = await exportBackupFile(loadedCards, `${t.appName} – záloha`);
    if (outcome === 'cancelled') return;
    setBackupMeta({ lastBackupAt: Date.now(), hasEverBackedUp: true });
    showToast(outcome === 'shared' ? t.backup.exportShared : t.backup.exportDownloaded);
  }, [loadedCards, showToast, t]);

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

    if (loadedCards.length === 0) {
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
    <div className="min-h-dvh bg-[#f2f2f7] text-black dark:bg-black dark:text-white">
      <main>
        {activeTab === 'home' ? (
          <HomePage
            cards={cards}
            nearbyCards={nearby.nearbyCards}
            gridColumns={prefs.gridColumns}
            backupStatus={backupStatus}
            showSafariBanner={showSafariBanner}
            onDismissSafariBanner={dismissSafariBanner}
            onSelectCard={(card) => setSelectedCardId(card.id)}
            onEditCard={handleOpenEdit}
            onDeleteCard={handleDeleteCard}
            onToggleFavorite={handleToggleFavorite}
            onAddCard={handleOpenAdd}
            onExportBackup={handleExportBackup}
            onImportBackup={handleTriggerImport}
          />
        ) : (
          <SettingsPage
            cards={loadedCards}
            theme={theme}
            onSetTheme={setTheme}
            persistStatus={persistStatus}
            lastBackupAt={backupMeta.lastBackupAt}
            cardCount={loadedCards.length}
            onExportBackup={handleExportBackup}
            onImportBackup={handleTriggerImport}
            onOcrCleared={() => showToast(t.settings.storageOcrCleared)}
            locationEnabled={nearby.enabled}
            locationStatus={nearby.status}
            savedPlacesCount={nearby.savedPlacesCount}
            onSetLocationEnabled={(value) => void handleSetLocationEnabled(value)}
            onClearPlaces={() => void handleClearPlaces()}
            prefs={prefs}
            onSetAutoFullscreen={setAutoFullscreen}
            onSetWakeLock={setWakeLockEnabled}
            onSetHaptics={setHapticsEnabled}
            onSetGridColumns={setGridColumns}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onAddCard={handleOpenAdd}
        onQuickScanCard={handleQuickScanCard}
      />

      <AnimatePresence>
        {selectedCard && (
          <CardDetailPage
            key={selectedCard.id}
            card={selectedCard}
            autoFullscreen={prefs.autoFullscreen}
            wakeLockEnabled={prefs.wakeLockEnabled}
            onBack={() => setSelectedCardId(null)}
            onEdit={handleOpenEdit}
            onDelete={handleDeleteCard}
            onToggleFavorite={handleToggleFavorite}
            onMarkUsed={handleMarkUsed}
            onPinLocation={handlePinCardLocation}
            onClearLocations={handleClearSingleCardLocations}
          />
        )}
      </AnimatePresence>

      <CardFormModal
        open={formOpen}
        initialCard={editingCard}
        prefillData={prefillSharedCard}
        autoStartScanner={autoStartScanner}
        onSave={handleSaveCard}
        onClose={() => {
          setFormOpen(false);
          setPrefillSharedCard(null);
          setAutoStartScanner(false);
        }}
      />

      <ImportModeDialog
        count={pendingImportCards ? pendingImportCards.length : null}
        onSelectMode={(mode) => void handleCompleteImport(mode)}
        onCancel={() => setPendingImportCards(null)}
      />

      <input
        ref={importInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleImportFileChange}
        className="hidden"
      />

      <ToastBanner message={toast} />
    </div>
  );
}
export default App;
