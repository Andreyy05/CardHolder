# Podporované formáty kódů a sdílení

Všechny čárové a 2D kódy se validují před uložením a vykreslují lokálně v prohlížeči přes `bwip-js/browser`.

## Přehled formátů

| Formát | Validace a chování |
| :--- | :--- |
| **EAN-13** | 12 nebo 13 číslic (validace GS1 kontrolní číslice; u 12 číslic ji doplní automaticky) |
| **EAN-8** | 7 nebo 8 číslic (validace / automatické doplnění GS1 kontrolní číslice) |
| **UPC-A** | 11 nebo 12 číslic (validace / automatické doplnění kontrolní číslice) |
| **Code 128** | Tisknutelné ASCII znaky (`0x20–0x7E`) |
| **Code 39** | `A–Z`, `0–9` a znaky `- . $ / + %` + mezera (automatický převod na velká písmena) |
| **QR kód** | Libovolný UTF-8 text nebo URL |
| **PDF417** | 2D řádkový kód |
| **Data Matrix** | 2D maticový kód |
| **Bez kódu** | Karty bez čárového kódu (pouze členské číslo a/nebo fotky líc–rub) |

## Sdílení jedné karty přes QR kód

V detailu karty lze vygenerovat kompaktní QR kód s prefixem `KARTICKY1:` a Base64URL-zakódovaným JSON objektem obsahujícím název, číslo, formát, barvu, štítky a poznámku (bez fotek, aby zůstal QR kód nízkohustotní a snadno čitelný).

Při naskenování tohoto QR kódu v aplikaci **Kartičky** (zadní kamerou nebo nahráním screenshotu) se nová karta okamžitě předvyplní.
