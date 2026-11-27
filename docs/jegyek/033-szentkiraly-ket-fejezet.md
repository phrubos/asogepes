# 033 · Szentkirály két fejezetben (hagyma, paradicsom), évszűrő helyett kapcsoló

**Státusz:** kész, jóváhagyásra vár (+ nyitott kérdések) · **Létrehozva:** 2026-11-27 · **Méret:** L

## Cél

A /kutatas oldalon Szentkirály két külön nagy fejezet lesz: **Szentkirály (hagyma)** csak a vöröshagymás tábla anyagával, **Szentkirály (paradicsom)** csak az ipari paradicsomos tábláéval. Az év-szűrés (25 / 26 választás, ami blokkokat rejt el vagy kettőz) mindenhonnan kikerül; a két év egymás alatt látszik; csak a Helyszín adatok kap kétállású ÉV-kapcsolót, ami csak azt a blokkot állítja át.

## Hatókör

- `experiment/ResearchScrollLayout.tsx`: új fejezet, rail-címkék, a szűrő ki.
- `experiment/pages/SzentkiralyCombinedPage.tsx` (hagyma), új `SzentkiralyTomatoCombinedPage.tsx` és `SzentkiralyTomatoInfoPage.tsx` (paradicsom), `SzentkirályInfoPage.tsx`, `SzentkiralyTomatoPage.tsx`, `FurtherMeasuresPage.tsx` (a hagyma/paradicsom váltó helyett fix tábla).
- `experiment/season/*`: `YearFilter`, `SiteYearSwitch` törölve; `SiteBlocks` egyszerűsítve (nincs szűrés, nincs évkettőzés).
- `experiment/pages/LakitelekInfoPage.tsx`, `LakitelekCombinedPage.tsx`: ugyanaz a kapcsoló-logika.
- `experiment/fieldmap/FieldMapCard.tsx`: a térkép-animáció fejezetenként csak a saját táblájára közelít.
- `lib/seasons.ts`: a paradicsomtábla talajhőmérséklete (Drive „VD-paradicsom-2026-kész”).
- Asztali és mobil.

## Nem nyúlunk hozzá

- A grafikonok, kártyák kinézete; Kecskemét-Borbás.

## Döntések

- 2026-11-27 (felhasználó): két fejezet; a hagymánál felül 2025 / 2026 billenő kapcsoló, ami csak azt a részt állítja át; a szűrés mindenhonnan kikerül.
- 2026-11-27 (felhasználó, pontosítás): kapcsoló csak ott, ahol nincs értelme a két évet egymás alá tenni: a Helyszín adatok (hagyma, Lakitelek). A talajszerkezet, a hőmérséklet, a Lakitelek-grafikon és -fotók mindkét évet egymás alatt mutatják; az egyéves blokkok a saját évükkel mindig látszanak. Az „Évek” sáv (gömbös vonal) kikerült.
- 2026-11-27 (felhasználó, review-lista): „optimálisan laza” a „laza” helyett a /kutatas szövegeiben; „További paraméterek”; paradicsom: kombinátorozott / ásógépezett parcella, csepegtető öntözés, nincs „Új tábla” és nincs kezeléskártya; „Hajtáshossz és gyökérszövet-sűrűség” blokk új szövegekkel; hagyma 2026: „Kontroll (kultivátor)”, nincs „februári” és csillag; K / Á kiírva a grafikonok alatt.
- 2026-11-27: a régi `?section=szentkiraly-paradicsom` link az új paradicsom-fejezetre visz.

## Nyitott kérdések

- [ ] A paradicsomtábla Arany-féle kötöttsége nincs a Drive-on: addig kimarad a tényekből.
- [x] „közös alap: 2025 kultivátor”: elengedve (felhasználó, 2026-11-27).
- [x] „+2,6 °C”: valószínűleg elírás, az adat szerinti +1,6 °C marad.
- [x] „a fotók feletti rész törlés”: kész.
- [ ] Talajélet (MK-1/2/3 helyett ásógépes / kontroll): a felhasználó később visszatér rá.
- [x] „optimálisan laza” mindenhol, ahol a mért réteget jelenti: főoldali kártya, Technológia eredménysorok, 3D jelmagyarázat, rozs-tábla, összegzés (HU + EN). A Probléma oldal általános művelés-leírásai maradtak.

## Kész, ha

- [ ] A railben: Szentkirály (hagyma), Szentkirály (paradicsom); nincs 25 / 26 választó sehol, nincs `evad-szk` / `evad-lk` szűrés
- [ ] A hagyma Helyszín adatok kapcsolója 2025 ↔ 2026 vált, csak azt a blokkot; a talajszerkezet és a hőmérséklet mindkét évet egymás alatt mutatja
- [ ] A hagyma-térkép csak a hagymatáblára, a paradicsom-térkép csak a paradicsomtáblára közelít
- [ ] `npx tsc --noEmit`, eslint hibamentes; `layout-check`, `mobile-check`, `token-check` zöld
- [ ] Szemmel: képernyőkép 390 és 1440 px-en

## Eredmény

2026-11-27: két fejezet a railben (03 Szentkirály (hagyma), 04 Szentkirály (paradicsom)); `YearFilter`, `SiteYearSwitch`, `YearBridge` törölve; `SiteBlocks`: kapcsolós blokk / egymás alatti évek / egyéves blokk. A térkép-animáció fejezetenként a saját táblájára közelít (`FieldMapCard` `pin`). Új: paradicsom Helyszín adatok és Talajhőmérséklet (10 és 20 cm; a Drive-táblázat „3 cm / 10 cm” oszlopai valójában a pontok 10 és 20 cm-es átlagai). tsc, eslint, token-, layout-, mobile-check zöld; clip-check: csak a térkép ismert helynevei.
