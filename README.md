# Kartičky – Offline PWA peněženka pro věrnostní karty

Minimalistická, rychlá a 100% privátní webová aplikace (PWA) pro ukládání věrnostních karet a slevových kódů. U pokladny zobrazíte čárový nebo QR kód na **2 klepnutí** — bez reklam, bez účtů, bez sledování a plně offline.

## Hlavní funkce

- **Přehled karet ve stylu Apple Wallet**: Mřížka s barvou obchodu a iniciálami, vyhledávání, filtrování podle štítků/skupin (*Potraviny*, *Lékárna*, *Sport* aj.), řazení (*nedávno použité* / *abecedně*), oblíbené nahoře.
- **Šablony českých obchodů**: Rychlé předvyplnění názvu, barvy, typu kódu i štítku pro Lidl, Albert, BILLA, Tesco, Kaufland, PENNY, Globus, dm, ROSSMANN, Dr.Max, BENU, IKEA, Decathlon, Alza, DATART a další.
- **3 způsoby přidání karty + fotky líc/rub**: Živý sken zadní kamerou (`@zxing/browser`), nahrání fotky/screenshotu s kódem, nebo ruční zadání. Volitelné fotky přední a zadní strany karty (komprimovaně uložené jako `Blob` v IndexedDB) včetně režimu *Bez kódu* pro razítkové či členské karty.
- **Sdílení jedné karty QR kódem**: V detailu karty lze jedním klepnutím zobrazit QR kód pro okamžité předání karty partnerovi (naskenováním přímo v Kartičkách se karta kompletně předvyplní).
- **8 formátů kódů (`bwip-js`)**: `EAN-13`, `EAN-8`, `UPC-A`, `Code 128`, `Code 39`, `QR`, `PDF417`, `Data Matrix` včetně validace kontrolních číslic a povolených znaků.
- **Pokladní detail**: Velký ostrý kód na čistě bílém pozadí, formátované číslo s tlačítkem *Kopírovat*, automatický **Screen Wake Lock** (displej nezhasne) a připomínka ke zvýšení jasu.
- **Ochrana dat na iOS**:
  - Automatické volání `navigator.storage.persist()` při startu.
  - Export zálohy do JSON přes **Web Share API** (uložení přímo do iOS Souborů / iCloudu) + fallback stažení.
  - Import JSON (sloučení se současnými kartami nebo úplné nahrazení).
  - Připomínka zálohy po 30 dnech a nabídka rychlého obnovení, pokud je databáze prázdná po předchozí záloze.
- **100% offline & dvojjazyčné**: Service Worker (`vite-plugin-pwa`), světlý/tmavý režim podle systému, čeština i angličtina.

---

## Lokální vývoj a testy

Vyžaduje Node.js 20+.

```bash
# 1. Instalace závislostí
npm install

# 2. Spuštění vývojového serveru
npm run dev

# 3. Spuštění unit testů (validace kódů + export/import)
npm test

# 4. Produkční build (včetně Service Workeru a PWA manifestu)
npm run build

# 5. Náhled produkčního buildu
npm run preview
```

---

## Nasazení zdarma (s HTTPS pro kameru)

> **Důležité:** Přístup ke kameře (`getUserMedia`) a Service Worker vyžadují zabezpečené připojení **HTTPS** (výjimkou je pouze `localhost` při vývoji).

### Vercel (nejrychlejší)
```bash
npx vercel --prod
```
Nebo propojte repozitář na [vercel.com](https://vercel.com) — Vercel automaticky rozpozná Vite (`Build Command: npm run build`, `Output Directory: dist`).

### Netlify
1. Nahrajte projekt na GitHub a připojte ho na [netlify.com](https://www.netlify.com).
2. Nastavte **Build command**: `npm run build` a **Publish directory**: `dist`.

### GitHub Pages
1. V `vite.config.ts` nastavte `base: '/<nazev-repozitare>/'` (pokud nasazujete do podcesty).
2. Spusťte `npm run build` a publikujte obsah složky `dist` přes GitHub Actions (`actions/deploy-pages`).

---

## Jak přidat Kartičky na plochu iPhonu (Safari)

1. Otevřete nasazenou HTTPS adresu v **Safari** na iPhonu.
2. Klepněte na ikonu **Sdílet** (čtvereček se šipkou nahoru v dolní liště).
3. Sjeďte dolů a klepněte na **Přidat na plochu** (*Add to Home Screen*).
4. Potvrďte **Přidat** (*Add*).

Aplikace se spustí přes celou obrazovku v standalone režimu bez lišt Safari, funguje plně offline a respektuje výřez i spodní indikátor iPhonu.

### Doporučení pro zálohy na iPhonu
Safari na iOS může u nepoužívaných webů promazat lokální úložiště. Použijte v aplikaci tlačítko **Exportovat zálohu (JSON)** a uložte soubor přes sdílecí nabídku přímo do **Soubory → iCloud Drive**.

---

## Struktura projektu

```text
src/
├── components/   # BarcodeCanvas, CardTile, CardFormModal, ScannerModal, ConfirmDialog, BottomNav, bannery
├── db/           # Dexie IndexedDB schéma, Card model, storage.persist(), CRUD
├── hooks/        # useWakeLock, useTheme, useInstallPrompt
├── i18n/         # České (cs) a anglické (en) překlady
├── lib/          # Validace a vykreslování kódů (barcode.ts), záloha (backup.ts), barvy (colors.ts) + testy
└── pages/        # HomePage, CardDetailPage, SettingsPage
```
