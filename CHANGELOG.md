# Changelog

Všechny podstatné změny projektu **Kartičky** jsou zdokumentovány v tomto souboru.

## [1.5.0] - 2026-12-26

### Přidáno
- **Offline OCR pro screenshoty z Klarny**: Vícepásmové dekódování v plném rozlišení (`GlobalHistogramBinarizer` + `InvertedLuminanceSource`) a lokální `tesseract.js` OCR (včetně invertované hlavičky a 1-znakové tolerance překlepů) pro automatické rozpoznání obchodu i čísla karty.
- **205 obchodů v šablonách**: Přidáno dalších 123 značek včetně *TchiboCard, BANDI Vamos, BestDrive, Zara, Reserved, Nike, adidas, MultiSport, Rohlík.cz, RegioJet, PID Lítačka*.
- **Ukazatel obsazeného místa v Nastavení**: Rozpad využití úložiště na karty, fotky líc–rub a offline OCR cache s možností jejího vymazání.
- **Pokladní a zobrazovací předvolby**: Přepínač 1/2 sloupce v mřížce, automatické otevírání fullscreen kódu po klepnutí, vypnutí/zapnutí Wake Locku a haptické odezvy.
- **1 klepnutí pro uložení polohy**: Tlačítko *Uložit polohu prodejny* přímo při otevření karty (automaticky aktivuje doporučování podle polohy).

### Opraveno
- Nastaveno `16 px` písmo u všech vstupních polí, aby iOS Safari při psaní nezazoomovalo.
- Zrychlené pružiny animací, `layout="position"` na kartách a tiché přednačtení `bwip-js` na pozadí.

## [1.4.0] - 2026-12-25

### Přidáno
- **Podpora formátu Aztec**: Přidáno vykreslování, validace i skenování Aztec kódů (výchozí pro *ČD In Karta*).
- **Rozpoznávání obchodů pro 1D i 2D kódy**: Pokryto všech 82 českých obchodů (QR, Aztec i alfanumerické Code 128/39 prefixy + učení prefixů ze všech uložených karet).
- **Doporučování podle polohy (100% offline)**: Zapamatování prodejny už při přidání karty i otevření v obchodě, sekce *Poblíž vás* a správa míst (`Připnout zde` / `Zapomenout`) přímo v detailu karty.
- **PWA App Shortcut**: Rychlá akce *Naskenovat kartu* (`/?action=scan`) přímo z ikony aplikace.

### Optimalizováno
- **3× menší `bwip-js` bundle**: Tree-shaking jen 9 používaných enkodérů zmenšil chunk z 960 kB na ~303 kB a offline cache na 1367 KiB.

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
