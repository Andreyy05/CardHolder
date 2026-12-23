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

## Klíčové funkce

- **Přehled ve stylu Apple Wallet**: Mřížka karet s barvou obchodu a iniciálami, vyhledávání, filtrování podle štítků (*Potraviny, Lékárna, Sport…*), řazení a oblíbené nahoře.
- **80+ šablon českých obchodů**: Rychlé předvyplnění s vyhledáváním pro *Lidl Plus, Albert, BILLA, Tesco, Kaufland, PENNY, Globus, makro, dm, ROSSMANN, Teta, Dr.Max, BENU, IKEA, OBI, HORNBACH, BAUHAUS, Decathlon, Alza, DATART, H&M, Deichmann, ORLEN, MOL, Shell, Starbucks, Cinema City, Super zoo* a desítky dalších.
- **Skenování i fotky líc–rub**: Živý sken zadní kamerou, dekódování ze screenshotu, ruční zadání a volitelné fotky přední/zadní strany karty (komprimovaně v IndexedDB).
- **Pokladní režim**: Ostrý kód na čistě bílém podkladu, kopírování čísla, **Screen Wake Lock** a připomínka jasu.
- **Sdílení jedné karty QR kódem**: Rychlé předání konkrétní kartičky partnerovi bez exportu celé peněženky.
- **Ochrana dat na iOS a 100% soukromí**: Vše jen v zařízení, `storage.persist()`, JSON záloha přes Web Share API (iCloud / Soubory) a 30denní připomínka.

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

1. [Podporované formáty kódů a QR sdílení](docs/BARCODES.md)
2. [Nasazení zdarma s HTTPS (Vercel, Netlify, GitHub Pages)](docs/DEPLOYMENT.md)
3. [Instalace na iPhone (Safari) a ochrana dat na iOS](docs/IOS_GUIDE.md)
4. [Architektura a struktura projektu](docs/ARCHITECTURE.md)

---

## Soukromí

Veškerá data zůstávají **výhradně v IndexedDB vašeho zařízení**. Aplikace nekomunikuje s žádným backendem, nevyžaduje přihlášení a neobsahuje žádné reklamy ani sledovací skripty.
