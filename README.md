<div align="center">

<img src="public/favicon.svg" alt="Kartičky — logo aplikace" width="88" height="88" />

# Kartičky

**Minimalistická, 100% offline PWA peněženka pro věrnostní karty a slevové kódy.**  
Navržená v nativním iOS / Apple Wallet stylu pro okamžité ukázání kódu u pokladny — bez reklam, registrace, cloudu a jakéhokoliv sledování.

[![React 19](https://img.shields.io/badge/React-19.0-149eca?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![TypeScript 5.7](https://img.shields.io/badge/TypeScript-5.7-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite 6](https://img.shields.io/badge/Vite-6.2-646cff?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4.0-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Dexie IndexedDB](https://img.shields.io/badge/IndexedDB-Dexie_4-f59e0b?style=flat-square)](https://dexie.org)
[![Vitest](https://img.shields.io/badge/Tests-62_passed-16a34a?style=flat-square&logo=vitest&logoColor=white)](docs/TESTING.md)
[![PWA Offline](https://img.shields.io/badge/PWA-100%25_Offline-000000?style=flat-square)](https://web.dev/progressive-web-apps/)

[Klíčové funkce](#-klíčové-funkce) • [Gesta u pokladny](#-ovládání-jednou-rukou-a-pokladní-gesta) • [Podporované kódy](#-podporované-čárové-a-2d-kódy) • [Instalace na iPhone](#-instalace-na-iphone-safari-pwa) • [Rychlý start](#-rychlý-start-pro-vývojáře) • [Architektura](#-architektura-a-struktura-projektu)

</div>

---

## Proč Kartičky?

Běžné aplikace na věrnostní karty bývají přeplněné reklamou, vyžadují účet, sbírají data o nákupech a v obchodě bez signálu často selhávají. **Kartičky** ukládají veškerá data **výhradně do IndexedDB vašeho telefonu** a zobrazí ostrý kód pod 1 sekundu i v režimu letadlo.

---

## ✨ Klíčové funkce

### 🪪 Apple Wallet vzhled & chytrá organizace
- **Mřížka (1 nebo 2 sloupce) i skládaný štos (*Apple Wallet Stack*)** — přepínejte rozložení jedním klepnutím a v Nastavení si zvolte kompaktní dvousloupcový nebo velký jednosloupcový přehled.
- **Řazení podle reálného používání** — oblíbené karty vždy nahoře, řazení podle *Nejčastěji používaných* (`usageCount`), *Nedávno použitých* nebo *Abecedně (A–Z)*.
- **Štítky a okamžité vyhledávání** — *Potraviny, Drogerie, Lékárna, Sport, Dům & Zahrada, Elektronika, Oblečení, Tankování, Jídlo & Káva* i vlastní štítky; všechny vstupy mají `16 px` písmo, takže iOS Safari při psaní nezazoomuje.
- **Nativní iOS Liquid Glass estetika** — pravá OLED černá (`#000000`) v tmavém režimu, `#f2f2f7` ve světlém režimu, plovoucí spodní ostrůvek (*Floating Island*) a plynulá fyzika animací respektující iOS volbu *Omezit pohyb*.

### ⚡ Pokladní režim bez kompromisů
- **Fullscreen kód (90° na šířku)** — klepnutím na kód (nebo volitelně hned při otevření karty) se zobrazí čistě bílý celoobrazovkový režim; 1D čárové kódy se automaticky otočí o 90° pro okamžité přečtení laserovými čtečkami.
- **Screen Wake Lock & haptická odezva** — volitelné přepínače v Nastavení pro udržení rozsvíceného displeje a jemnou vibrační odezvu.
- **Fotky přední a zadní strany s 1× / 2× lupou** — komprimované JPEG `Blob` snímky přímo v IndexedDB pro razítkové kartičky a průkazy bez čárového kódu.

### 🇨🇿 205 šablon obchodů, skener & screenshoty z Klarny (offline OCR)
- **205 přednastavených českých i zahraničních značek** — *Lidl Plus, Albert, BILLA, Tesco, Kaufland, PENNY, Globus, dm, ROSSMANN, Dr.Max, BENU, IKEA, OBI, Alza, Decathlon, TchiboCard, BANDI Vamos, BestDrive, ČD In Karta, MultiSport* a desítky dalších.
- **Import ze screenshotu (Klarna, Apple Wallet…) s offline OCR** — při nahrání screenshotu aplikace přečte kód ve vícepásmovém režimu (včetně tmavého režimu přes `InvertedLuminanceSource`) a pomocí lokálního `tesseract.js` (včetně invertované hlavičky a tolerance překlepů) automaticky rozpozná obchod i záložní číslo karty.
- **Hardwarový skener s baterkou (`torch`)** — kombinuje nativní `BarcodeDetector` API s `@zxing/browser` a rozpoznává obchody i z URL v QR/Aztec kódech nebo prefixů 1D karet.

### 📍 Offline doporučování podle polohy („Poblíž vás“)
- **100% soukromé učení míst** — při otevření nebo přidání karty v obchodě si aplikace lokálně uloží polohu prodejny (nebo ji lze kdykoliv připnout jedním klepnutím přímo v detailu karty tlačítkem *Uložit polohu prodejny*).
- **Sekce „Poblíž vás“** — při příchodu do 150 m od zapamatované prodejny zobrazí odpovídající karty hned nahoře nad vyhledáváním. Poloha nikdy neopouští zařízení.

### 🔗 Sdílení, zálohování a přehled úložiště
- **Sdílení jedné karty odkazem i QR kódem** — předání konkrétní kartičky přes iMessage / AirDrop / WhatsApp (`/?import=KARTICKY1:...`) nebo z displeje na displej.
- **4vrstvá ochrana dat na iOS** — `navigator.storage.persist()`, kompletní JSON záloha (včetně fotek a zapamatovaných míst) přes iOS Share Sheet na iCloud Drive, 30denní připomínka a rychlá obnova.
- **Přehled využitého místa v Nastavení** — iOS segmentovaný ukazatel (`navigator.storage.estimate()`) rozdělený na data karet, fotky líc–rub a offline OCR cache s možností jejího smazání.

---

## 👆 Ovládání jednou rukou a pokladní gesta

| Gesto / Akce | Co udělá |
| :--- | :--- |
| **Klepnutí na čárový / QR kód** | Zvětší kód na celý bílý displej (u 1D kódů otočený o **90° na šířku**) |
| **Stažení prstem dolů (*Swipe-to-dismiss*)** | Zavře detail karty (tažením za horní lištu nebo barevnou kartu) i formulář |
| **Dlouhé podržení tlačítka `+` v ostrůvku** | Přeskočí formulář a **okamžitě spustí kameru skeneru** |
| **Dlouhé podržení kartičky na ploše** | Otevře iOS kontextové menu (*Oblíbené, Sdílet, Upravit, Smazat*) |
| **Klepnutí na fotku líc / rub** | Otevře fullscreen prohlížeč fotky s přiblížením **1× / 2×** |

---

## 📊 Podporované čárové a 2D kódy

Všechny kódy se detekují automaticky, validují před uložením a vykreslují lokálně přes tree-shakovaný `bwip-js/browser` (~303 kB chunk).

| Formát | Typ | Validace a chování |
| :--- | :---: | :--- |
| **EAN-13** | 1D | 12 nebo 13 číslic — kontrola GS1 číslice (u 12 číslic ji automaticky doplní) |
| **EAN-8** | 1D | 7 nebo 8 číslic — kontrola / automatický dopočet GS1 kontrolní číslice |
| **UPC-A** | 1D | 11 nebo 12 číslic — kontrola / automatický dopočet kontrolní číslice |
| **Code 128** | 1D | Tisknutelné ASCII znaky (`0x20–0x7E`), výchozí pro alfanumerická čísla |
| **Code 39** | 1D | `A–Z`, `0–9`, mezera a `- . $ / + %` (automatický převod na velká písmena) |
| **QR kód** | 2D | Libovolný UTF-8 řetězec, členské ID nebo URL |
| **Aztec** | 2D | 2D maticový kód (např. *ČD In Karta*, jízdenky) |
| **PDF417** | 2D | Vícerozměrný řádkový kód |
| **Data Matrix** | 2D | Kompaktní 2D maticový kód |
| **Bez kódu** | — | Karty pouze s členským číslem, poznámkou nebo fotkami líc–rub |

---

## 📱 Instalace na iPhone (Safari PWA)

1. Otevřete nasazenou HTTPS adresu v prohlížeči **Safari** na iPhonu (v Androidu v **Chrome**).
2. Klepněte na ikonu **Sdílet** (čtvereček se šipkou nahoru) ve spodní liště Safari.
3. Vyberte **Přidat na plochu** (*Add to Home Screen*) a potvrďte **Přidat**.
4. Spusťte **Kartičky** z plochy — aplikace poběží na celou obrazovku a plně offline (včetně PWA zkratky *„Naskenovat kartu“* přes `/?action=scan`).

---

## 🚀 Rychlý start pro vývojáře

Vyžaduje **Node.js 20+** a `npm`.

```bash
git clone https://github.com/Andreyy05/CardHolder.git
cd CardHolder
npm install
npm run dev      # předvývojový skript copy-ocr + Vite HMR server
npm test         # 14 testovacích sad (62 unit testů ve Vitestu)
npm run build    # copy-ocr + tsc -b + produkční PWA build do dist/
npm run preview  # lokální náhled produkčního buildu
```

> **Poznámka k offline OCR:** Soubory Tesseract workeru, WASM jádra a jazykového modelu (`public/ocr/*`) se automaticky zkopírují z `node_modules` při `npm run dev` i `npm run build` pomocí [`scripts/copy-ocr-assets.mjs`](scripts/copy-ocr-assets.mjs). Do úvodní Workbox precache se nepřidávají — stahují se z vlastní domény až při prvním nahrání screenshotu a následně se uloží do `CacheFirst` cache `karticky-ocr`.

---

## 🏗️ Architektura a struktura projektu

```text
CardHolder/
├── public/                 # PWA ikony (192, 512, maskable), apple-touch-icon.png, favicon.svg
├── scripts/                # copy-ocr-assets.mjs (příprava self-hosted /ocr souborů)
├── docs/                   # Rozšířená dokumentace (FEATURES, BARCODES, IOS_GUIDE, DEPLOYMENT, TESTING, ARCHITECTURE)
├── src/
│   ├── components/         # Modulární UI komponenty (Floating Island, WalletPassHeader, CardLocationBar,
│   │                       #   NearbyCardsSection, StorageUsageCard, PreferencesSettingsCard,
│   │                       #   FullscreenBarcodeModal, PhotoLightboxModal, ScannerModal, ShareCardModal…)
│   ├── db/                 # Dexie IndexedDB schéma (v1 -> v3), CRUD, poloha karet, storage.persist()
│   ├── hooks/              # useAppPreferences, useNearbyCards, useWakeLock, useTheme,
│   │                       #   useInstallPrompt, useLongPress, useObjectUrl, useViewMode (+ testy)
│   ├── i18n/               # Kompletní česká (cs) a anglická (en) lokalizace + test parity klíčů
│   ├── lib/                # barcode, imageScan, ocr, screenshotText, storeDetection, storeKeywords,
│   │                       #   stores (205 obchodů), geo, storageUsage, backup, shareCard, image, colors, haptics (+ testy)
│   ├── pages/              # HomePage, CardDetailPage, SettingsPage
│   └── types/              # Sdílené TypeScript typy (SortMode, ViewMode, DetailViewTab)
├── CHANGELOG.md            # Historie verzí projektu
├── vercel.json             # Cache hlavičky pro PWA Service Worker
└── vite.config.ts          # Vite 6 + Tailwind 4 + vite-plugin-pwa (Workbox + App Shortcuts)
```

---

## 🔒 Soukromí a bezpečnost

- **0 % cloudu, 100 % lokálně:** Karty, fotky líc–rub, zapamatovaná místa prodejen i rozpoznávání screenshotů (OCR) probíhají výhradně na vašem zařízení.
- **Žádná telemetrie:** Aplikace neobsahuje žádné analytické skripty, reklamy ani externí fonty či API volání.
