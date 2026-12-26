# Přehled funkcí a pokladních gest

Aplikace **Kartičky** je navržena tak, aby odbavení u pokladny trvalo méně než dvě sekundy a ovládání jednou rukou na iPhonu odpovídalo nativním iOS aplikacím.

## 1. Pokladní UX a iOS gesta

- **Stažení prstem dolů (Swipe-to-dismiss)**: Otevřený detail karty i spodní formulář pro přidání/úpravu karty lze plynule stáhnout prstem dolů bez nutnosti sahat do horního rohu displeje.
- **Fullscreen kód na 1 klepnutí**: Klepnutím přímo na čárový nebo QR kód v detailu karty se otevře celoobrazovkový bílý pokladní režim. U 1D čárových kódů (EAN-13, EAN-8, UPC-A, Code 128, Code 39) se kód automaticky otočí o **90° na šířku**, aby jej starší laserové čtečky přečetly okamžitě i přes ochranné sklo.
- **Screen Wake Lock**: Při otevření detailu karty aplikace zabrání zhasnutí displeje.
- **Dlouhé podržení karty (iOS Context Menu)**: Podržením prstu na kartičce na domovské obrazovce se otevře plovoucí kontextové menu (*Oblíbené, Sdílet kartu, Upravit, Smazat*) s jemnou haptickou odezvou.

## 2. Rychlé skenování a chytré vyplňování

- **Rychlý sken podržením `+`**: Dlouhým podržením středového tlačítka `+` v plovoucím spodním ostrůvku se rovnou spustí kamera skeneru.
- **Hardwarový `BarcodeDetector` + Baterka (`torch`)**: Skener prioritně využívá nativní hardwarové API prohlížeče s automatickým fallbackem na `@zxing/browser` a nabízí přisvícení bleskem pro skenování lesklých plastových kartiček v šeru.
- **Automatická detekce formátu i obchodu**: Typ kódu (EAN-13, EAN-8, UPC-A, QR, Aztec, Code 128…) se rozpozná automaticky při skenu i psaní čísla. Při skenování QR/Aztec kódu nebo alfanumerického čárového kódu aplikace sama pozná všech 205 českých i evropských obchodů (i bez diakritiky nebo podle prefixu uložených karet).
- **Offline čtení screenshotů z Klarny (OCR)**: Při nahrání screenshotu peněženkové aplikace dekóduje čárový/QR kód ve vícepásmovém režimu a pomocí lokálního `tesseract.js` (včetně invertované hlavičky pro tmavé karty) rozpozná obchod i záložní číslo.
- **Doporučování podle polohy (100% offline)**: Při otevření nebo přidání karty v obchodě si aplikace zapamatuje polohu prodejny přímo v telefonu a příště v okolí (150 m) ukáže kartu nahoře v sekci *Poblíž vás* — s možností uložit nebo smazat místa jedním klepnutím přímo v detailu karty.
- **Pokladní předvolby & ukazatel místa v Nastavení**: Možnost zvolit 1 nebo 2 sloupce mřížky, automatické otevírání fullscreen kódu, vypnutí/zapnutí Wake Locku a haptiky i přehled obsazeného místa v telefonu (karty, fotky, OCR cache).

## 3. Organizace při větším počtu karet

- **Mřížka vs. Apple Wallet štos**: Přepínač zobrazení na domovské obrazovce umožňuje volit mezi přehlednou dvousloupcovou mřížkou a skládaným štosem karet pod sebou ve stylu Apple Wallet.
- **Řazení podle reálného používání**: Kromě řazení *Naposledy použité* a *A–Z* počítá databáze `usageCount` a umožňuje řadit karty podle *Nejčastěji používaných* (oblíbené zůstávají vždy nahoře).
- **Lupový náhled fotek líc–rub**: Fotky přední a zadní strany karty lze klepnutím otevřít přes celý displej s přepínáním přiblížení **1× / 2×** pro kontrolu drobných členských čísel nebo razítek.
