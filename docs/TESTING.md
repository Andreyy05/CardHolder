# Testování a kontrolní seznam pro iPhone

## Automatizované unit testy (Vitest)

Spuštění všech testovacích sad:

```bash
npm test
```

Pokryté oblasti:

- `src/lib/barcode.test.ts` — validace GS1 kontrolních číslic (EAN-13, EAN-8, UPC-A), automatické doplnění 12→13 / 7→8 / 11→12 číslic, Code 128, Code 39 a automatická detekce formátu.
- `src/lib/backup.test.ts` — serializace a validace JSON záloh včetně Base64 fotek, štítků a počítadla `usageCount`.
- `src/lib/shareCard.test.ts` — kódování a dekódování `KARTICKY1:` payloadu i sdílených URL odkazů (`/?import=KARTICKY1:...`).
- `src/lib/stores.test.ts` — integrita 205 šablon obchodů a vyhledávání bez diakritiky.
- `src/lib/storeDetection.test.ts` — rozpoznávání 1D/2D kódů a prefixů uložených karet.
- `src/lib/screenshotText.test.ts` — rozpoznání obchodu a čísla z OCR textu screenshotů (včetně překlepů).
- `src/lib/geo.test.ts` & `src/hooks/useNearbyCards.test.ts` — haversinův výpočet vzdálenosti, slučování míst a připnutí polohy na 1 klepnutí.
- `src/lib/storageUsage.test.ts` — formátování bajtů a výpočet velikosti karet a fotek.
- `src/lib/colors.test.ts` — výpočet kontrastního písma (WCAG relativní jas) a iniciál obchodu.
- `src/lib/image.test.ts` — převod Base64 Data URL na binární `Blob`.
- `src/lib/haptics.test.ts` — bezpečné volání Vibration API, fallback na iOS a respektování přepínače v Nastavení.
- `src/i18n/i18n.test.ts` — 100% shoda klíčů mezi českou (`cs`) a anglickou (`en`) lokalizací a interpolace proměnných.
- `src/hooks/useInstallPrompt.test.ts` — detekce iOS Safari mimo standalone PWA režim.

## Kontrolní seznam na reálném iPhonu (Safari PWA)

1. Otevřete HTTPS adresu v Safari → **Sdílet → Přidat na plochu** a spusťte aplikaci z ikony na ploše.
2. Podržte tlačítko **`+`** v plovoucím ostrůvku dole a ověřte okamžité spuštění kamery + přepínání blesku (**Baterka**).
3. Otevřete kartu, klepněte na čárový kód pro **90° fullscreen režim** a vyzkoušejte zavření karty stažením prstem dolů.
4. V detailu karty vyzkoušejte **Sdílet → Sdílet odkaz na kartu** přes AirDrop nebo iMessage.
5. Zapněte **Režim letadlo**, aplikaci zcela ukončete a znovu otevřete — všechny karty, kódy i fotky se načtou okamžitě offline bez probliknutí prázdného stavu.
