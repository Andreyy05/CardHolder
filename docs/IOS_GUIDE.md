# Instalace na iPhone a ochrana dat na iOS

## Přidání na plochu v Safari

1. Otevřete nasazenou HTTPS adresu v prohlížeči **Safari** na iPhonu.
2. Klepněte na ikonu **Sdílet** (čtvereček se šipkou nahoru v dolní liště).
3. Zvolte **Přidat na plochu** (*Add to Home Screen*) a potvrďte **Přidat**.

Aplikace se poté spouští v celoobrazovkovém standalone režimu, respektuje výřez i spodní indikátor (`viewport-fit=cover` + safe-area) a funguje plně offline.

## Ochrana dat proti promazání v Safari (iOS)

Safari na iOS může při delší nečinnosti vyčistit lokální úložiště webových aplikací. **Kartičky** proto implementují čtyři vrstvy ochrany:

1. **Trvalé úložiště**: Při každém startu volá `navigator.storage.persist()` a stav zobrazuje v Nastavení.
2. **Export přes Web Share API**: Tlačítko *Exportovat zálohu (JSON)* otevře nativní iOS nabídku sdílení pro přímé uložení souboru do **Soubory → iCloud Drive**.
3. **30denní připomínka**: Aplikace sleduje datum posledního exportu a po 30 dnech (nebo před první zálohou) připomene vytvoření nové kopie.
4. **Rychlé obnovení**: Pokud je databáze prázdná, ale existuje záznam o předchozí záloze, domovská obrazovka rovnou nabídne import ze souboru.
