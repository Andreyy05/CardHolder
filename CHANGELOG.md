# Changelog

Všechny podstatné změny projektu **Kartičky** jsou zdokumentovány v tomto souboru.

## [1.3.0] - 2026-12-24

### Přidáno
- **Pokladní fullscreen režim (90°)**: Klepnutím na čárový kód se otevře čistě bílý celoobrazovkový náhled otočený na šířku pro maximální čitelnost laserovými skenery.
- **Nativní iOS gesta**: Stažení detailu karty i formuláře prstem dolů (*Swipe-to-dismiss*), dlouhé podržení karty pro iOS kontextové menu a dlouhé podržení `+` pro okamžitý sken kamerou.
- **Sdílení karty odkazem**: Podpora deep-link URL `/?import=KARTICKY1:...` přes nativní iOS Share Sheet (iMessage, AirDrop, WhatsApp) vedle QR kódu.
- **Hardwarový skener a baterka**: Využití nativního `BarcodeDetector` API s automatickým fallbackem na `@zxing/browser` a ovládání přisvícení bleskem (`torch`).
- **Apple Wallet štos a chytré řazení**: Přepínač zobrazení *Mřížka / Štos*, počítadlo `usageCount` (Dexie v3) pro řazení *Nejčastěji používané* a fullscreen lupa 1×/2× pro fotky líc–rub.
- **Chytré našeptávání obchodů**: Automatické párování barvy a štítku při psaní názvu obchodu (včetně shody bez diakritiky).

### Vylepšeno
- Odstraněno mikro-probliknutí prázdného stavu při startu aplikace během čtení z IndexedDB.
- Modulární rozdělení UI komponent, custom hooků (`useLongPress`, `useObjectUrl`, `useViewMode`) a rozšíření Vitest testů na 9 testovacích sad.

## [1.2.0] - 2026-12-23

### Přidáno
- **Apple iOS / Liquid Glass redesign**: OLED `#000000` tmavý režim, `#f2f2f7` světlý režim, sjednocený plovoucí spodní ostrůvek (*Floating Island*) u spodního home indikátoru a animované iOS přepínače.
- **Automatická detekce typu kódu**: Skrytí technického výběru formátu za volitelnou rozbalovací sekci.

## [1.1.0] - 2026-12-23

### Přidáno
- **82 šablon českých obchodů** s vyhledáváním, barvami a výchozími štítky (*Potraviny, Drogerie, Lékárna, Sport, Dům & Zahrada, Elektronika, Oblečení, Tankování, Jídlo & Káva*).
- **Fotky přední a zadní strany karty** ukládané komprimovaně jako JPEG `Blob` v IndexedDB + podpora karet bez čárového kódu.
- **QR sdílení jedné karty** (`KARTICKY1:`) mezi telefony bez exportu celé peněženky.

## [1.0.0] - 2026-12-23

### Přidáno
- První offline-first PWA verze peněženky **Kartičky** (React 19, TypeScript, Tailwind CSS 4, Dexie IndexedDB, `bwip-js`, `@zxing/browser`, `vite-plugin-pwa`).
- Ochrana dat na iOS (`navigator.storage.persist()`, JSON export přes Web Share API, 30denní připomínka zálohy) a kompletní CZ/EN lokalizace.
