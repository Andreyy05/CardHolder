# Architektura a struktura projektu

## Technický stack

- **Frontend**: React 19, TypeScript 5, Vite 6, Tailwind CSS 4, Framer Motion, Lucide Icons
- **PWA & Offline**: `vite-plugin-pwa` (Workbox precaching, auto-update, manifest, ikony včetně `apple-touch-icon` a maskable)
- **Databáze**: IndexedDB přes Dexie.js (`KartickyDB` v2: `cards`, `meta`, indexované `*tags`, binární `Blob` fotky)
- **Výkon**: `bwip-js/browser` a `@zxing/browser` jsou rozdělené do samostatných chunků a načítají se až na vyžádání (lazy-loading), takže první načtení zůstává pod 1 s.

## Adresářová struktura

```text
CardHolder/
├── public/
│   ├── favicon.svg
│   ├── apple-touch-icon.png
│   ├── pwa-192x192.png
│   ├── pwa-512x512.png
│   └── pwa-maskable-512x512.png
├── docs/
│   ├── BARCODES.md
│   ├── DEPLOYMENT.md
│   ├── IOS_GUIDE.md
│   └── ARCHITECTURE.md
├── src/
│   ├── components/   # BarcodeCanvas, CardTile, CardFormModal, ScannerModal, ShareCardModal, ConfirmDialog, BottomNav, bannery
│   ├── db/           # Dexie IndexedDB schéma (v2), CRUD, storage.persist()
│   ├── hooks/        # useWakeLock, useTheme, useInstallPrompt
│   ├── i18n/         # České (cs) a anglické (en) překlady
│   ├── lib/          # barcode.ts, backup.ts, shareCard.ts, stores.ts, image.ts, colors.ts + Vitest testy
│   └── pages/        # HomePage, CardDetailPage, SettingsPage
├── index.html
├── vite.config.ts
└── package.json
```
