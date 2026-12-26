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

Všechny kódy se validují před uložením a vykreslují lokálně na `<canvas>` přes `bwip-js/browser` na ostrém `#FFFFFF` podkladu s tichou zónou (*quiet zone*). Formát se detekuje **automaticky**.

| Formát | Typ | Validace a automatické chování |
| :--- | :---: | :--- |
| **EAN-13** | 1D | 12 nebo 13 číslic — kontrola GS1 číslice (u 12 číslic ji automaticky dopočítá) |
| **EAN-8** | 1D | 7 nebo 8 číslic — kontrola / automatický dopočet GS1 kontrolní číslice |
| **UPC-A** | 1D | 11 nebo 12 číslic — kontrola / automatický dopočet kontrolní číslice |
| **Code 128** | 1D | Tisknutelné ASCII znaky (`0x20–0x7E`), univerzální pro alfanumerická čísla karet |
| **Code 39** | 1D | `A–Z`, `0–9`, mezera a `- . $ / + %` (automatický převod na velká písmena) |
| **QR kód** | 2D | Libovolný UTF-8 řetězec, členské ID nebo URL |
| **PDF417** | 2D | Vícerozměrný řádkový kód používaný na dopravních a členských průkazech |
- **Data Matrix** | 2D | Kompaktní 2D maticový kód |
| **Aztec** | 2D | 2D kód používaný např. na ČD In Kartě a jízdenkách |
| **Bez kódu** | — | Karty pouze s členským číslem, poznámkou nebo fotkami přední a zadní strany |

---

## 📱 Instalace na iPhone (Safari PWA)

1. Otevřete nasazenou HTTPS adresu aplikace v prohlížeči **Safari** na iPhonu (v Androidu v **Chrome**).
2. Klepněte na tlačítko **Sdílet** (čtvereček se šipkou nahoru) ve spodní liště Safari.
3. Vyberte **Přidat na plochu** (*Add to Home Screen*) a potvrďte **Přidat**.
4. Spusťte **Kartičky** přímo z ikony na ploše — aplikace poběží v nativním celoobrazovkovém režimu bez adresního řádku a 100% offline.

> **Tip pro maximální bezpečí dat na iOS:** Po přidání prvních karet přejděte do **Nastavení → Exportovat zálohu (JSON)** a uložte soubor přes iOS nabídku sdílení na **iCloud Drive**.

---

## 🚀 Rychlý start pro vývojáře

### Požadavky
- **Node.js 20+** a `npm`

### Instalace a spuštění

```bash
# 1. Naklonování repozitáře
git clone https://github.com/Andreyy05/CardHolder.git
cd CardHolder

# 2. Instalace závislostí
npm install

# 3. Vývojový server s HMR
npm run dev
```

### Dostupné skripty

| Příkaz | Popis |
| :--- | :--- |
| `npm run dev` | Spustí lokální vývojový server Vite |
| `npm test` | Spustí všech 9 testovacích sad ve Vitestu (36 unit testů) |
| `npm run test:watch` | Spustí Vitest v interaktivním watch režimu |
| `npm run build` | Ověří typy (`tsc -b`), sestaví produkční bundle a vygeneruje Workbox Service Worker |
| `npm run preview` | Spustí lokální server nad produkčním PWA buildem ze složky `dist/` |

> **Poznámka ke kameře:** Prohlížeče povolují přístup ke kameře (`getUserMedia`) pouze na `http://localhost` nebo přes **HTTPS**. Pro testování skeneru na reálném telefonu použijte nasazenou HTTPS adresu (např. Vercel).

---

## ☁️ Nasazení zdarma (HTTPS)

Aplikace je čistě statická SPA/PWA bez serverových závislostí — nasazení zabere minutu a je zcela zdarma:

- **Vercel (doporučeno):** Importujte repozitář na [vercel.com/new](https://vercel.com/new) → Framework Preset: `Vite`, Build Command: `npm run build`, Output Directory: `dist`. Soubor [`vercel.json`](vercel.json) s hlavičkami pro Service Worker je již připraven.
- **Netlify:** *Add new site → Import an existing project* → Build command: `npm run build`, Publish directory: `dist`.
- **GitHub Pages:** Nastavte v [`vite.config.ts`](vite.config.ts) `base: '/CardHolder/'`, sestavte `npm run build` a publikujte obsah `dist/` přes GitHub Actions (`actions/deploy-pages`).

---

## 🏗️ Architektura a struktura projektu

Těžké knihovny pro vykreslování a čtení kódů (`bwip-js/browser`, `@zxing/browser` i samotný `ScannerModal`) jsou **dynamicky code-splitnuté** a načítají se až ve chvíli potřeby (přičemž Workbox Service Worker všechny chunky na pozadí uloží do offline cache). První spuštění aplikace je tak okamžité a bez problikávání prázdného stavu.

```text
CardHolder/
├── public/                 # PWA ikony (192, 512, maskable), apple-touch-icon.png, favicon.svg
├── docs/                   # Rozšířená technická a uživatelská dokumentace
│   ├── ARCHITECTURE.md     # Detailní popis architektury a Dexie v3 schématu
│   ├── BARCODES.md         # Specifikace formátů kódů, skeneru a KARTICKY1 protokolu
│   ├── DEPLOYMENT.md       # Návody pro Vercel, Netlify a GitHub Pages
│   ├── FEATURES.md         # Přehled pokladních funkcí a iOS gest
│   ├── IOS_GUIDE.md        # Safari PWA instalace a 4 vrstvy ochrany dat na iOS
│   └── TESTING.md          # Přehled Vitest testů a QA checklist pro reálný iPhone
├── src/
│   ├── components/         # Modulární UI komponenty (Floating Island, WalletPassHeader,
│   │                       #   FullscreenBarcodeModal, PhotoLightboxModal, CardContextMenu,
│   │                       #   ScannerModal, ShareCardModal, pickery šablon, barev, štítků a fotek)
│   ├── db/                 # Dexie IndexedDB (v1 -> v3 migrace), CRUD operace, storage.persist()
│   ├── hooks/              # useWakeLock, useTheme, useInstallPrompt, useLongPress,
│   │                       #   useObjectUrl, useViewMode (+ unit testy)
│   ├── i18n/               # Kompletní česká (cs) a anglická (en) lokalizace + test parity klíčů
│   ├── lib/                # Validace a generování kódů, JSON zálohy, QR/URL sdílení,
│   │                       #   82 českých obchodů, komprese fotek, kontrast barev, haptika (+ testy)
│   ├── pages/              # HomePage, CardDetailPage, SettingsPage
│   └── types/              # Sdílené TypeScript typy (SortMode, ViewMode, DetailViewTab)
├── CHANGELOG.md            # Historie verzí projektu
├── vercel.json             # Konfigurace cache hlaviček pro PWA Service Worker
└── vite.config.ts          # Vite 6 + Tailwind 4 + vite-plugin-pwa (Workbox)
```

---

## 📚 Další dokumentace

- [Přehled funkcí a pokladních iOS gest](docs/FEATURES.md)
- [Podporované formáty kódů, skener s baterkou a sdílení](docs/BARCODES.md)
- [Instalace na iPhone (Safari) a ochrana dat na iOS](docs/IOS_GUIDE.md)
- [Nasazení zdarma s HTTPS (Vercel, Netlify, GitHub Pages)](docs/DEPLOYMENT.md)
- [Architektura a modulární struktura projektu](docs/ARCHITECTURE.md)
- [Testování a kontrolní seznam pro iPhone](docs/TESTING.md)
- [Historie verzí (Changelog)](CHANGELOG.md)

---

## 🔒 Soukromí a bezpečnost

- **0 % cloudu, 100 % lokálně:** Všechna čísla karet, poznámky i fotky zůstávají výhradně v `IndexedDB` vašeho prohlížeče.
- **Žádná telemetrie:** Aplikace neobsahuje Google Analytics, Sentry, reklamní SDK ani žádné externí fonty či skripty — po prvním načtení nevytváří žádný síťový provoz.
