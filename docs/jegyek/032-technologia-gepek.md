# 032 · Technológia: gépfotók térkövön, gyári műszaki adatok, főbb eredmények

**Státusz:** folyamatban · **Létrehozva:** 2026-11-23 · **Méret:** M

## Cél

A szakértői review (2026-11-23) alapján a Technológia oldal modelljei hitelesek legyenek. Ásógép nem áll szántóföldön kiállítva, ezért a fotókon térkő legyen a gép alatt. A műszaki adatok a gyártótól származzanak, és ne legyen üres a panel. Az eredményblokk a valós gépszerepeket mutassa.

## Hatókör

- `public/images/38SX_new.jpeg`, `38WX_new.jpeg`, `40SX_new.jpeg`: a talaj helyett térkő (fal, nano-banana-2.1 edit; a gép, a feliratok és a kompozíció változatlan). Az eredetiek a git történetben (`git show HEAD:public/images/38SX_new.jpeg`).
- `src/lib/data.ts` (`modelDetails`): gyári adatok (imants.com 38-as és 40-es sorozat oldala), a jellemzők ellenőrzött forrásból.
- `src/components/solution-v2/ModelSection.*`: több adatsor. A „Kísérleti eredmények” cím „Főbb eredmények” lett, mindkét évből.
- Gépszerepek a kutatási adatokban: Szentkirály 2025 = 38WX mélylazítás (55 cm), utána 38SX ásás (30 cm). A 38SX eddig „38WX ásógép (30 cm + 55 cm mélylazítás)” néven szerepelt.

## Nem nyúlunk hozzá

- A Kutatás oldal mérési adatai.
- Az asztali és mobil elrendezés felépítése (csak a tartalom bővül).

## Döntések

- 2026-11-23 (felhasználó): minden sima ásógépes kezelés mindkét évben a 38SX-szel készült. A 45 cm-es mélyásás (Kecskemét-Borbás, Lakitelek I.) a 40SX-szel. Szentkirályon a lazítást a 38WX, az ásást a 38SX végezte.
- 2026-11-23: a 38SX-nél „Főbb eredmények” (2025 + 2026). A 40SX a saját mélyásógépes eredményeit mutatja. A 38WX-nél eredményblokk helyett egy mondat a lazításról, és utalás a 38SX eredményeire.
- 2026-11-23 (felhasználó): a műszaki adatok és a jellemzők két oszlopban; cél, hogy egy modell minden eleme egy képernyőn legyen. Ezért az eredmények évenként két oszlopban állnak, a szövegek rövidebbek, a forrássor a panel fejlécében van. Telefonon a műszaki adatok két oszlopban, ikon nélkül.
- 2026-11-23: a gyártó a 38SX teljesítményigényét 95 LE-ben adja meg (legfeljebb 160 LE). Az oldalon eddig 90–150 LE állt, ezt javítottuk. A gyártó több szélességi változatot ad (250–300 cm), ezért sávok szerepelnek.

- 2026-11-23 (felhasználó): ahol a lazítás az ásással jár együtt, a 38WX dolgozott: Lakitelek II. (lazítás 50 + ásógép 30 cm) és VI. parcella (lazítás 50 + szántás + ásógép 25 cm). A 3D-diagram felirata (II., VI. → 38WX) és a 38WX blokk saját eredményei ennek megfelelően változtak. A 38SX csak a lazítás nélküli ásógépes kezeléseket végezte.
- 2026-11-23 (felhasználó): a Kutatás herójában „Szentkirályon kettő” helyett „Ásógép és kontroll”; a kultivátoros szakasz címéből kikerült a „nehéz” (`CultivatorSection.tsx`).

## Nyitott kérdések

- [ ] Melyik szélességi változat dolgozott a kísérletben (pl. 38SX300, 40SX300R)? Ha kiderül, a sávok helyére pontos értékek kerülhetnek.

## Kész, ha

- [x] (felhasználó, 11-23) Asztali gépen egy modell teljes blokkja (cím, kép és adatok, eredmények) görgetés nélkül kifér: 1366×768, 1440×900, 1552×807, 1920×1080

- [x] A három fotón térkő van a gép alatt, a gép és a feliratok változatlanok
- [x] Minden modellnél legalább 5 gyári adatsor, forrással a `data.ts`-ben
- [x] A 38SX blokk címe „Főbb eredmények”, 2025-ös és 2026-os sorokkal
- [x] Nincs „38WX ásógép (30 cm + 55 cm mélylazítás)” a `src`-ben
- [x] `npx tsc --noEmit` hibamentes, `layout-check.js`, `clip-check.js`, `token-check.js` zöld
- [x] Szemmel: képernyőkép 390 és 1440 px-en

## Eredmény

2026-11-23: kész, jóváhagyásra vár. Blokkmagasság a cím tetejétől az eredménykártya aljáig: 1366×768: 38SX 717, 40SX 713, 38WX 566 px; 1552×807: 728 / 678 / 566 px; mind kifér. tsc, eslint, layout-check, mobile-check, clip-check (/technologia, /en/technology) és token-check zöld. A checker subagent ebben a munkamenetben nem volt elérhető, az ellenőrzést kézzel futtattuk.
