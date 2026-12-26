# Architektura a struktura projektu

## Technický stack

- **Frontend**: React 19, TypeScript 5.7, Vite 6, Tailwind CSS 4, Framer Motion, Lucide Icons
- **PWA & Offline**: `vite-plugin-pwa` (Workbox precaching všech assetů, auto-update, manifest, `apple-touch-icon` a maskable ikony)
- **Databáze**: IndexedDB přes Dexie.js (`KartickyDB` v3: `cards`, `meta`, indexované `*tags`, počítadlo `usageCount`, komprimované JPEG `Blob` fotky líc–rub)
- **Výkon**: `bwip-js/browser`, `@zxing/browser` a `ScannerModal` jsou rozdělené do samostatných chunků a načítají se až na vyžádání (lazy-loading), takže první načtení zůstává pod 1 s a start neproblikává prázdným stavem.

## Adresářová struktura

```text
CardHolder/
├── public/               # PWA ikony, favicon.svg, apple-touch-icon.png (a generované /ocr)
├── scripts/              # copy-ocr-assets.mjs (příprava self-hosted /ocr souborů)
├── docs/                 # Rozšířená dokumentace (FEATURES, BARCODES, IOS_GUIDE, DEPLOYMENT, TESTING, ARCHITECTURE)
├── src/
│   ├── components/       # Modulární UI komponenty (Floating Island, WalletPassHeader,
│   │                     #   FullscreenBarcodeModal, PhotoLightboxModal, CardContextMenu,
│   │                     #   CardLocationBar, NearbyCardsSection, StorageUsageCard,
│   │                     #   PreferencesSettingsCard, pickery formuláře i nastavení)
│   ├── db/               # Dexie IndexedDB schéma (v1 -> v3), CRUD, poloha karet, storage.persist()
│   ├── hooks/            # useAppPreferences, useWakeLock, useTheme, useInstallPrompt,
│   │                     #   useLongPress, useNearbyCards, useObjectUrl, useViewMode (+ unit testy)
│   ├── i18n/             # České (cs) a anglické (en) překlady + test parity klíčů
│   ├── lib/              # barcode, imageScan, ocr, screenshotText, storeDetection, storeKeywords,
│   │                     #   stores (205 obchodů), geo, storageUsage, backup, shareCard, image, colors, haptics (+ testy)
│   ├── pages/            # HomePage, CardDetailPage, SettingsPage
│   └── types/            # Sdílené UI typy (SortMode, ViewMode, DetailViewTab)
├── CHANGELOG.md
├── index.html
├── vite.config.ts
└── package.json
```
