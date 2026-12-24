<div align="center">

<img src="public/favicon.svg" alt="Kartičky logo" width="84" height="84" />

# Kartičky

**Minimalistická, 100% offline PWA peněženka pro věrnostní karty a slevové kódy.**  
Navržená v nativním iOS / Apple Wallet stylu pro bleskové ukázání kódu u pokladny — bez reklam, účtů a sledování.

[![React](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6-646cff?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![PWA](https://img.shields.io/badge/PWA-Offline_Ready-18181b?style=flat-square)](https://web.dev/progressive-web-apps/)

</div>

---

## Klíčové funkce

- **Apple Wallet vzhled & štos karet**: Přepínání mezi mřížkou a skládaným štosem karet, plovoucí spodní ostrůvek (*Floating Island*), vyhledávání, filtrování podle štítků (*Potraviny, Lékárna, Sport…*) a řazení podle *Nejčastěji používaných*.
- **Pokladní fullscreen režim & iOS gesta**: Klepnutí na čárový kód jej zvětší přes celý bílý displej (otočený o **90° na šířku** pro laserové čtečky), **Screen Wake Lock** drží rozsvícený displej, detail i formulář lze stáhnout prstem dolů (*Swipe-to-dismiss*) a podržení karty otevře rychlé kontextové menu.
- **82 šablon českých obchodů & chytré našeptávání**: Rychlý výběr i automatické párování barvy a štítku při psaní názvu (*Lidl Plus, Albert, BILLA, Tesco, Kaufland, PENNY, Globus, dm, ROSSMANN, Dr.Max, BENU, IKEA, Alza, Decathlon, Baťa, ORLEN…*).
- **Rychlý sken s baterkou & fotky líc–rub**: Podržení `+` rovnou spustí kameru (hardwarový `BarcodeDetector` + `@zxing/browser` fallback + přisvícení bleskem), automaticky rozpozná typ kódu a umožní uložit fotky přední/zadní strany s 1×/2× lupou.
- **Sdílení jedné karty odkazem i QR kódem**: Pošlete konkrétní kartičku přes iMessage / AirDrop / WhatsApp (`/?import=KARTICKY1:...`) nebo ji ukažte jako QR kód.
- **Ochrana dat na iOS a 100% soukromí**: Vše jen v IndexedDB zařízení, `storage.persist()`, JSON záloha přes Web Share API (iCloud / Soubory) a 30denní připomínka.

---

## Rychlý start

Vyžaduje **Node.js 20+**.

```bash
git clone https://github.com/Andreyy05/CardHolder.git
cd CardHolder
npm install
npm run dev      # vývojový server
npm test         # unit testy (Vitest)
npm run build    # produkční PWA build
npm run preview  # lokální náhled buildu
```

---

## Podrobná dokumentace

1. [Přehled funkcí a pokladních iOS gest](docs/FEATURES.md)
2. [Podporované formáty kódů, skener s baterkou a sdílení](docs/BARCODES.md)
3. [Instalace na iPhone (Safari) a ochrana dat na iOS](docs/IOS_GUIDE.md)
4. [Nasazení zdarma s HTTPS (Vercel, Netlify, GitHub Pages)](docs/DEPLOYMENT.md)
5. [Architektura a modulární struktura projektu](docs/ARCHITECTURE.md)
6. [Testování a kontrolní seznam pro iPhone](docs/TESTING.md)
7. [Historie verzí (Changelog)](CHANGELOG.md)

---

## Soukromí

Veškerá data zůstávají **výhradně v IndexedDB vašeho zařízení**. Aplikace nekomunikuje s žádným backendem, nevyžaduje přihlášení a neobsahuje žádné reklamy ani sledovací skripty.
