# Instalace na iPhone, iOS gesta a ochrana dat

## Přidání na plochu v Safari

1. Otevřete nasazenou HTTPS adresu v prohlížeči **Safari** na iPhonu.
2. Klepněte na ikonu **Sdílet** (čtvereček se šipkou nahoru v dolní liště).
3. Zvolte **Přidat na plochu** (*Add to Home Screen*) a potvrďte **Přidat**.

Aplikace se poté spouští v celoobrazovkovém standalone režimu s OLED `#000000` tmavým vzhledem, plovoucím spodním ostrůvkem (*Floating Island*) těsně nad home indikátorem a funguje 100% offline.

## Nativní iOS ovládání jednou rukou

- **Stažení karty či formuláře dolů**: Detail karty i spodní sheet zavřete přirozeným potažením prstem shora dolů.
- **Klepnutí na čárový kód**: Zvětší kód na celý bílý displej (u 1D kódů otočený o 90° na šířku).
- **Podržení tlačítka `+`**: Dlouhý stisk středového `+` v dolním ostrůvku okamžitě otevře kameru skeneru (stejně jako PWA zkratka *Naskenovat kartu* přes `/?action=scan`).
- **Připnutí prodejny u karty**: V detailu karty lze jedním klepnutím uložit aktuální polohu (*Uložit polohu prodejny*) nebo zapomenout místa jen pro vybranou kartu.
- **Psaní bez automatického zoomu**: Všechna vyhledávací i formulářová pole používají minimálně `16 px` písmo, takže Safari při klepnutí do pole stránku nepřibližuje.
- **Podržení kartičky v seznamu**: Otevře iOS kontextové menu (*Oblíbené, Sdílet kartu, Upravit, Smazat*).

## Ochrana dat proti promazání v Safari (iOS)

Safari na iOS může při delší nečinnosti vyčistit lokální úložiště webových aplikací. **Kartičky** proto implementují čtyři vrstvy ochrany:

1. **Trvalé úložiště**: Při každém startu volá `navigator.storage.persist()` a stav zobrazuje v Nastavení.
2. **Export přes Web Share API**: Tlačítko *Exportovat zálohu (JSON)* otevře nativní iOS nabídku sdílení pro přímé uložení souboru do **Soubory → iCloud Drive**.
3. **30denní připomínka**: Aplikace sleduje datum posledního exportu a po 30 dnech (nebo před první zálohou) připomene vytvoření nové kopie.
4. **Rychlé obnovení**: Pokud je databáze prázdná, ale existuje záznam o předchozí záloze, domovská obrazovka rovnou nabídne import ze souboru.
