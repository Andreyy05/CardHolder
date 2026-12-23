<div align="center">

<img src="public/favicon.svg" alt="Kartičky logo" width="84" height="84" />

# Kartičky

**Minimalistická, 100% offline PWA peněženka pro věrnostní karty a slevové kódy.**  
Navržená pro rychlé zobrazení kódu u pokladny na **2 klepnutí** — bez reklam, účtů a sledování.

[![React](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6-646cff?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![PWA](https://img.shields.io/badge/PWA-Offline_Ready-18181b?style=flat-square)](https://web.dev/progressive-web-apps/)

</div>

---

## Proč Kartičky?

Většina aplikací na věrnostní karty vyžaduje registraci, zobrazuje akční letáky nebo posílá analytiku na servery třetích stran. **Kartičky** fungují výhradně lokálně v zařízení, startují pod 1 sekundu, respektují nativní vzhled iPhonu (Safari standalone režim, safe areas) i Androidu a pracují plně bez internetu.

---

## Klíčové funkce

| Oblast | Možnosti |
| :--- | :--- |
| **Přehled karet** | Mřížka ve stylu Apple Wallet s barvou obchodu a iniciálami, vyhledávání, filtrování podle štítků, řazení (*nedávno použité* / *A–Z*), oblíbené nahoře |
| **Šablony obchodů** | 20 přednastavených českých obchodů (*Lidl Plus, Albert, BILLA, Tesco, Kaufland, PENNY, Globus, dm, ROSSMANN, Dr.Max, BENU, IKEA, Decathlon, Alza…*) |
| **Přidání karty** | Živý sken zadní kamerou (`@zxing/browser`), dekódování nahraného obrázku/screenshotu nebo ruční zadání s živým náhledem kódu |
| **Fotky líc / rub** | Volitelné fotky přední a zadní strany karty (automaticky komprimované jako `Blob` v IndexedDB) + režim **Bez kódu** pro razítkové a členské karty |
| **Pokladní detail** | Ostrý HiDPI kód na čistě bílém pozadí, formátované číslo + kopírování, aktivní **Screen Wake Lock** a připomínka jasu displeje |
| **Sdílení jedné karty** | Vygenerování kompaktního QR kódu (`KARTICKY1:`) pro okamžité předání jedné karty partnerovi bez exportu celé peněženky |
| **Ochrana dat na iOS** | `navigator.storage.persist()` při startu, JSON export přes **Web Share API** (uložení do Souborů / iCloudu), připomínka zálohy po 30 dnech a rychlé obnovení |
| **Přizpůsobení** | Světlý / tmavý režim podle systému, čeština i angličtina (`CZ / EN`) |

---

## Podporované formáty kódů

Všechny kódy se validují před uložením a vykreslují lokálně přes `bwip-js`:

| Formát | Validace a chování |
| :--- | :--- |
| **EAN-13** | 12 nebo 13 číslic (kontrola GS1 kontrolní číslice; u 12 číslic ji doplní automaticky) |
| **EAN-8** | 7 nebo 8 číslic (kontrola / automatické doplnění GS1 kontrolní číslice) |
| **UPC-A** | 11 nebo 12 číslic (kontrola / automatické doplnění kontrolní číslice) |
| **Code 128** | Tisknutelné ASCII znaky (`0x20–0x7E`) |
| **Code 39** | `A–Z`, `0–9` a znaky `- . $ / + %` + mezera (automatický převod na velká písmena) |
| **QR kód** | Libovolný UTF-8 text nebo URL (využíváno i pro sdílení karet) |
| **PDF417** | 2D řádkový kód |
| **Data Matrix** | 2D maticový kód |
| **Bez kódu** | Karty bez čárového kódu (pouze členské číslo a/nebo fotky líc–rub) |

---

## Technický stack

- **Frontend**: React 19, TypeScript 5, Vite 6, Tailwind CSS 4, Framer Motion, Lucide Icons
- **PWA & Offline**: `vite-plugin-pwa` (Workbox precaching, auto-update, web manifest, `apple-touch-icon`, maskable ikony)
- **Lokální úložiště**: IndexedDB přes Dexie.js (`dexie`, `dexie-react-hooks`) – verze schématu `v2` s podporou štítků a binárních `Blob` fotek
- **Čárové kódy & skenování**: `bwip-js/browser` + `@zxing/browser` (obě knihovny jsou lazy-loaded pro rychlý start aplikace)
- **Testy**: Vitest (19 unit testů pokrývajících validaci všech formátů, export/import zálohy, 30denní připomínky i QR sdílení)

---

## Rychlý start (lokální vývoj)

Vyžaduje **Node.js 20+**.

```bash
# Klonování repozitáře
git clone https://github.com/Andreyy05/CardHolder.git
cd CardHolder

# Instalace závislostí
npm install

# Vývojový server (HMR)
npm run dev

# Unit testy
npm test

# Produkční build včetně Service Workeru a manifestu
npm run build

# Lokální náhled produkční PWA
npm run preview
```

---

## Nasazení zdarma (s HTTPS pro kameru)

> **Poznámka:** Skenování kamerou (`navigator.mediaDevices.getUserMedia`) a Service Worker vyžadují **HTTPS** (výjimkou je lokální `localhost`).

### Vercel (doporučeno)
```bash
npx vercel --prod
```
Nebo repozitář propojte na [vercel.com](https://vercel.com) — Build Command `npm run build`, Output Directory `dist`.

### Netlify
1. Připojte repozitář na [netlify.com](https://www.netlify.com).
2. Nastavte **Build command**: `npm run build` a **Publish directory**: `dist`.

### GitHub Pages
1. Pokud nasazujete do podcesty repozitáře, nastavte v `vite.config.ts` hodnotu `base: '/CardHolder/'`.
2. Zkompilujte `npm run build` a publikujte obsah `dist/` přes GitHub Actions (`actions/deploy-pages`).

---

## Instalace na iPhone (Safari PWA)

1. Otevřete nasazenou HTTPS adresu v prohlížeči **Safari** na iPhonu.
2. Klepněte na ikonu **Sdílet** v dolní liště Safari.
3. Zvolte **Přidat na plochu** (*Add to Home Screen*) a potvrďte **Přidat**.

### Ochrana dat na iOS
Safari na iOS může při dlouhé nečinnosti vyčistit lokální data webů. Aplikace proto:
- při každém spuštění žádá o trvalé úložiště (`navigator.storage.persist()`),
- umožňuje jedním klepnutím exportovat zálohu do JSON přes nativní **iOS Share Sheet** přímo do **Soubory / iCloud Drive**,
- připomíná zálohu po 30 dnech a při prázdné databázi po dřívější záloze nabídne okamžité obnovení.

---

## Struktura projektu

```text
CardHolder/
├── public/
│   ├── favicon.svg
│   ├── apple-touch-icon.png
│   ├── pwa-192x192.png
│   ├── pwa-512x512.png
│   └── pwa-maskable-512x512.png
├── src/
│   ├── components/
│   │   ├── BackupBanner.tsx        # Připomínka zálohy (30 dnů) a rychlé obnovení
│   │   ├── BarcodeCanvas.tsx       # Ostré HiDPI vykreslení kódů přes bwip-js
│   │   ├── BottomNav.tsx           # Spodní navigace + plovoucí "+" tlačítko
│   │   ├── CardFormModal.tsx       # Přidání / úprava karty, šablony, štítky, fotky
│   │   ├── CardTile.tsx            # Karta ve stylu Apple Wallet
│   │   ├── ConfirmDialog.tsx       # Nativní přístupný <dialog> pro potvrzení smazání
│   │   ├── SafariInstallBanner.tsx # Návod „Sdílet → Přidat na plochu“ v iOS Safari
│   │   ├── ScannerModal.tsx        # Živý skener zadní kamerou (@zxing/browser)
│   │   └── ShareCardModal.tsx      # Sdílení jedné karty přes QR kód
│   ├── db/
│   │   └── index.ts                # Dexie IndexedDB (v2), CRUD, storage.persist()
│   ├── hooks/
│   │   ├── useInstallPrompt.ts     # Detekce iOS Safari mimo standalone režim
│   │   ├── useTheme.ts             # Světlý / tmavý / systémový režim
│   │   └── useWakeLock.ts          # Screen Wake Lock API s obnovením při návratu
│   ├── i18n/
│   │   ├── cs.ts                   # České překlady
│   │   ├── en.ts                   # Anglické překlady
│   │   └── index.tsx               # React Context + interpolace
│   ├── lib/
│   │   ├── backup.ts               # JSON export (Web Share API), import, 30denní hlídání
│   │   ├── barcode.ts              # Validace všech formátů, GS1 kontrolní číslice, render
│   │   ├── colors.ts               # Paleta karet + WCAG výpočet kontrastu textu
│   │   ├── image.ts                # Klientská komprese fotek líc/rub a Base64 převod
│   │   ├── shareCard.ts            # Kodér/dekodér QR sdílení (KARTICKY1:)
│   │   ├── stores.ts               # Šablony českých obchodů a předvolené štítky
│   │   └── *.test.ts               # Vitest unit testy
│   └── pages/
│       ├── HomePage.tsx            # Mřížka karet, vyhledávání, filtr štítků, řazení
│       ├── CardDetailPage.tsx      # Pokladní detail, záložky Kód/Líc/Rub, Wake Lock
│       └── SettingsPage.tsx        # Vzhled, jazyk, záloha/obnovení, stav úložiště
├── index.html
├── vite.config.ts
└── package.json
```

---

## Soukromí

Veškerá data zůstávají **výhradně v IndexedDB vašeho zařízení**. Aplikace nekomunikuje s žádným backendem, nevyžaduje přihlášení a neobsahuje žádné reklamy ani sledovací skripty.
