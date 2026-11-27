# 034 · Lakitelek: a megrendelő javítási listája

**Státusz:** kész, jóváhagyásra vár (+ nyitott kérdések) · **Létrehozva:** 2026-11-27 · **Méret:** M

## Cél

A /kutatas Lakitelek-fejezete a megrendelő 2026-11-27-i jegyzetei szerint: mind a 7 parcellaszám a térképen, egységes eredménytábla 2025-re és 2026-ra, a „tarló” rész helyén a kutatók értelmezése, új talajélet-történet, irányt mutató nyilak a további paramétereknél, egyszerűbb rozsfotó-blokk.

## Hatókör

- `experiment/fieldmap/FieldMapCard.*`: a 7 parcellaszám fehéren, a sávokon, a sáv irányában.
- `experiment/FieldChart3DCanvas.tsx`: a penetrométer hegye az I. parcella első mérésénél áll (2025: 31 cm, 2026: 41 cm); „Optimálisan laza réteg” a jelmagyarázatban.
- `experiment/pages/LakitelekChartPage.*`, `lib/seasons.ts`: 2025 is mérésnaponkénti értéktáblát kap (nincs értékelő sáv); 2026: nincs „tarló”, új összefoglaló szöveg.
- `experiment/pages/LakitelekSoilLifePage.tsx`: az 1. lépés („Egy pont = egy parcella”) ki, új történet (aszály, oxidáció, bolygatás, II–III. 300 fölött).
- `experiment/pages/FurtherMeasuresPage.*`: nyíl a változás irányában (térfogattömeg, humusz), új térfogattömeg-szöveg (V. parcella), víztelítettség: rámutatva / koppintva a pont parcellája.
- `experiment/pages/LakitelekRyeBoard.*`: „maroknyi gabonabokor”, nincs BBCH, nyilas léptetés a kártyán, nincs szöveges jellemzés, nincs „hogyan igazítottuk” bekezdés.
- Magyar és angol, asztali és mobil.

## Nem nyúlunk hozzá

- A többi helyszín; a 3D jelenet kinézete a penetrométeren kívül.

## Döntések

- 2026-11-27 (felhasználó, megrendelői jegyzet): a fenti pontok.
- 2026-11-27 (értelmezés): „25 is legyen ráírva” = a 2025-ös 3D chart is az „optimálisan laza” megnevezést kapja; „a penetrométer 31-ig megy” = 2025-ben a penetrométer hegye 31 cm-en áll (az I. parcella májusi értéke).

## Változatok (csak új vizuális blokknál)

- Mockup oldal: https://claude.ai/artifact/3aStXtVBnPkCott9b7iSkK · választott: A (táblázat, a változás egy címkében) · módosítások: a címke színe az irányt jelzi (térfogattömeg: tömörebb narancs, lazább zöld; humusz: nőtt zöld, csökkent narancs)

## Nyitott kérdések

- [ ] Talajélet: „nedvességtartalom mellette?” – kerüljön-e a talajélet mellé a víztelítettség?
- [ ] A „tarló” jelzés a talajélet-diagram júliusi pontjánál és a további paraméterek szövegében maradjon-e?

## Kész, ha

- [ ] A Lakitelek-térképen az utolsó nézetben mind a 7 parcellaszám látszik, fehéren, a sávon
- [ ] 2025-ben a penetrométer 31 cm-ig megy, 2026-ban 41 cm-ig
- [ ] Az „Eredmények összefoglalása” 2025-ben és 2026-ban ugyanúgy néz ki (cm-értékek hónaponként); 2026-ban nincs „tarló”
- [ ] Talajélet: nincs „Egy pont = egy parcella” lépés; az új szövegek a számokkal egyeznek
- [ ] További paraméterek: nyíl a változás irányában; a víztelítettség pontjai rámutatásra / koppintásra / billentyűre megmutatják a parcellát
- [ ] Rozs: nincs BBCH, nincs jellemző szöveg, nincs módszertani bekezdés; nyilakkal léptethető
- [ ] `npx tsc --noEmit`, eslint hibamentes; `layout-check`, `mobile-check`, `token-check` zöld
- [ ] Szemmel: képernyőkép 390 és 1440 px-en

## Eredmény

2026-11-27: térkép: mind a 7 római szám fehéren a sávokon, a sáv irányában (keskeny sávnál, telefonon lépcsőzetesen a sáv hossza mentén). 3D: penetrométer az I. parcella első értékéig (2025: 31, 2026: 41 cm), „Optimálisan laza réteg” a jelmagyarázatban és a hengerleírásban. Eredmények összefoglalása: 2025 is hónaponkénti cm-tábla (értékelő sáv és leírás-tooltip törölve, CSS-sel együtt); 2026: nincs „tarló”, helyén a kutatói szöveg; a Fő eredmények kártyáról is kikerült a tarló-mondat. Talajélet: 6 lépés (aszály, legbolygatottabb parcellák −30–57 % vs −23–26 %, I. legoxidatívabb, II–III. 300 fölött, gomba:baktérium, kövess egy parcellát). További paraméterek: nyíl a változás irányában, új térfogattömeg-szöveg (V. +0,07 g/cm³), víztelítettség: rámutatásra a pont parcellája + parcella-gombsor (koppintás, billentyű). Rozs: „maroknyi gabonabokor”, nincs BBCH, nincs jellemző szöveg és módszertani bekezdés, nyilas léptetés a kártyán. tsc, eslint, layout-, mobile-, token-check zöld; szemmel 1440 és 390 px.

2026-11-27 (felhasználó, 2. kör): az eredménytábla értékei mellett kis pötty a henger színében (≤ 10 piros, 10–25 sárga, > 25 cm zöld), maga a szám semleges; színjelmagyarázat a tábla alatt; „cm” helyett „Optimálisan laza réteg, cm” a fejléc bal oldalán; telefonon rövid hónapnevek (Ápr., Máj., Aug.). Az évszám kis arany címke a 3D chart tetején, csak teljes képernyőn (a nagy vízjel elvetve: túl hivalkodó). Közös zónaszínek: `experiment/looseZones.ts`.

2026-11-27 (felhasználó, 3. kör): talajélet: a feliratdobozok a diagram alsó üres sávjába kerültek rövid alcímmel (telefonon csak az érték), nem takarják a hónapneveket és a pontokat. További paraméterek: a nyilas „súlyzó” helyett táblázat (A változat): parcella, kezelés, április, július, változás címkével („tömörebb +0,07”, „lazább −0,02”, „nem változott”; humusz: „nőtt / csökkent / alig változott”, ±0,05 alatt), a legnagyobb változás sora kiemelve; telefonon a két érték és a kezelés egy cellában. tsc, eslint, token-, layout-, mobile-check zöld; clip-check: csak a térképek ismert helynevei.
