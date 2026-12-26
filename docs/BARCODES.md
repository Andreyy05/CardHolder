# Podporované formáty kódů, skenování a sdílení

Všechny čárové a 2D kódy se automaticky detekují, validují před uložením a vykreslují lokálně v prohlížeči přes `bwip-js/browser`.

## Přehled formátů a automatická detekce

Uživatel nemusí formát vybírat ručně — aplikace jej určí ze skeneru nebo podle délky a znaků zadaného čísla (s možností ruční změny v sekci * Pokročilé nastavení kódu*).

| Formát | Validace a chování |
| :--- | :--- |
| **EAN-13** | 12 nebo 13 číslic (validace GS1 kontrolní číslice; u 12 číslic ji doplní automaticky) |
| **EAN-8** | 7 nebo 8 číslic (validace / automatické doplnění GS1 kontrolní číslice) |
| **UPC-A** | 11 nebo 12 číslic (validace / automatické doplnění kontrolní číslice) |
| **Code 128** | Tisknutelné ASCII znaky (`0x20–0x7E`), výchozí pro alfanumerická a jiná čísla |
| **Code 39** | `A–Z`, `0–9` a znaky `- . $ / + %` + mezera (automatický převod na velká písmena) |
| **QR kód** | Libovolný UTF-8 text nebo URL (automaticky při zadání URL nebo dlouhého textu) |
| **PDF417** | 2D řádkový kód |
| **Data Matrix** | 2D maticový kód |
| **Aztec** | 2D maticový kód (např. ČD In Karta, jízdenky) |
| **Bez kódu** | Karty bez čárového kódu (pouze členské číslo a/nebo fotky líc–rub) |

## Hardwarové skenování a přisvícení (Baterka)

Živý skener (`ScannerModal`) kombinuje dva enginy:
1. **Nativní `BarcodeDetector` API** — pokud jej prohlížeč podporuje, využívá hardwarově akcelerované rozpoznávání přímo v systému.
2. **Fallback `@zxing/browser`** — zajišťuje plnou kompatibilitu napříč všemi verzemi iOS Safari a Androidu, včetně čtení kódu z nahraného screenshotu.

Pokud zadní kamera telefonu podporuje režim `torch`, zobrazí se přímo v náhledu tlačítko **Baterka** pro přisvícení v šeru.

## Čtení screenshotů (Klarna, Apple Wallet) a offline OCR

Při nahrání obrázku nebo screenshotu (`imageScan.ts`) probíhá dekódování v plném rozlišení (`4096 px`) bez vyhlazení přes `HybridBinarizer`, `GlobalHistogramBinarizer` i `InvertedLuminanceSource` na celém snímku a středových výřezech. Pokud se obchod nepozná ze samotného kódu, spustí se lokální `tesseract.js` OCR (ve dvou průchodech včetně invertované horní hlavičky) a spáruje se s 205 šablonami obchodů.

## Sdílení jedné karty (QR kód i přímý odkaz)

V detailu karty (nebo z kontextového menu na domovské obrazovce) lze sdílet konkrétní kartu dvěma způsoby:

1. **QR kód (`KARTICKY1:<base64url>`)** — druhý telefon jej naskenuje přímo v aplikaci *Kartičky*.
2. **Sdílet odkaz (`/?import=KARTICKY1:<base64url>`)** — odešle odkaz přes nativní iOS Share Sheet (iMessage, AirDrop, WhatsApp); po otevření odkazu se karta příjemci rovnou předvyplní k uložení.
