# 035 · 2026-os drónképek az „Egyéb fotók” alatt

**Státusz:** folyamatban (hagyma 3 képpár kész) · **Létrehozva:** 2026-11-28 · **Méret:** L

## Cél

A 2026-os PIX4Dfields-repülésekből (hagyma, paradicsom, Lakitelek; 3–3 időpont) jellemző részletek nagy felbontásban,
csúszkás ortofotó–hőkép párként, a kutatói jegyzetek szerinti jelölésekkel (mintavételi pontok, kontroll keret,
mélyásógép nyoma).

## Hatókör

- `/kutatas` (és `/en/research`): Szentkirály (hagyma) „Egyéb fotók” 2025 + 2026 egymás alatt; később paradicsom
  (új „Egyéb fotók”, csak 2026) és Lakitelek 2026.
- A meglévő fotónézegető (`PhotoViewer` + `BeforeAfterSlider`), új blokk nincs → nem kell 3 vázlat.
- Feldolgozás: `scripts/drone/` (README ott).

## Nem nyúlunk hozzá

- A 2025-ös fotók és szövegeik.
- Telefonos előnézet: a jelölések ott rejtve maradnak (mint eddig), a teljes képernyős nézet mutatja őket.

## Döntések

- 2026-11-28 (felhasználó): az „Egyéb fotók” évei **egymás alá** kerülnek, mint a többi évenkénti összehasonlításnál
  (nem blokkonkénti kapcsoló; a fejezetnek egy ÉV-kapcsolója van a Helyszín adatokban). Menüben `2025 · 2026` alpontok.
- 2026-11-28 (felhasználó): a csúszka ugyanolyan, mint tavaly; a hőskála **fokok nélkül** („hidegebb ↔ melegebb”),
  mert a 2026-os exportokban csak kiszínezett hőkép van.
- 2026-11-28 (felhasználó): nem teljes táblaképek, hanem jellemző részletek; a felhasználó a vázlatok 25 m-es rácsán
  jelöli ki őket (pl. „HE_0301 K2–N5”).
- A pontnevek „m” végződése (K-3m, Á-3m, Á-5m) a mélyásógép átlós nyomvonalán fekvő pontokat jelöli (a pontok erre
  az egyenesre esnek) — feltételezés, a weboldal szövege nem állítja.
- 2026-11-28 (felhasználó): az egész tábla ásógépezett a kontroll sáv kivételével, így a kivágás a sáv bármelyik oldaláról jöhet; a képeken a sáv fölött és alatt is „Ásógépezett” felirat van.
- A hőkép-mozaik nem fedi pixelre az ortofotót (május: ~12 m a tábla végén, június: ~5–19 m), ezért a hőkép ablakát kivágásonként, mindkét képen látszó részletre (gyomfolt, sorvég) illesztjük: `scripts/drone/cut.py … th_dx th_dy`.
- Személynév a felületen és a fájlnevekben nincs (`hagyma_2026-03-01_*.jpg`).

## Nyitott kérdések

- [ ] **Ne felejtsük el (felhasználó, 11-28):** az összes 2025-ös képen is egységes jelölés-design legyen a két évben
  (ORTOFOTÓ / HŐTÉRKÉP címkék, keretek, pontok, feliratok, skála), a 2026-os hagymakép mintájára. Érintett:
  `locations.*.photos` a `lib/data.ts`-ben (Szentkirály, Kecskemét-Borbás, Lakitelek 2025), régi `°C` skálák maradnak.

- [x] Hagyma 05.15. (tábla vége, 43 × 36 m) és 06.24. (gyomcsomók a kontrollban, 40 × 33 m) beépítve.
- [ ] 05.15. hőkép: a jegyzet szerint „a kontrol hidegebb”, a kivágásban ez nem egyértelmű (színskála-becslés: kontroll ≈ az ásógépezett sávok között) — a szöveg ezért nem állítja; a felhasználó nézze meg.
- [ ] Paradicsom (04.10., 05.22., 07.25. GNDVI/SIPI2) és Lakitelek (04.10., 06.05., 07.25. bálák) kivágásai — a felhasználó jelöli ki.
- [ ] Melyik drón készítette a 2026-os képeket (a vízjelben 2025-ben „DJI MAVIC 3 Thermal” állt; most csak „szoftver: Pix4D”)?

## Kész, ha

- [x] Hagyma 2026.03.01. K2–N5: ortofotó + hőkép pixelre illesztve, 2560 × 2125 px, kontroll keret, 3 pont, „Mélyásógép nyoma” felirat
- [x] `?section=szentkiraly-photos-2025` és `-2026` a blokkra görget (top = 80 px, 1440 px)
- [x] `npx tsc --noEmit` hibamentes (src); `layout-check`, `token-check` zöld
- [x] Angol szöveg (`research-en.ts`)
- [x] Hagyma 05.15. és 06.24. beépítve (`hagyma_2026-05-15_*`, `hagyma_2026-06-24_*`)
- [ ] Paradicsom és Lakitelek kivágásai
- [ ] Szemmel: képernyőkép 390 és 1440 px-en minden új képpárról

## Eredmény

1. képpár (2026-11-28): `public/images/kutatás_pics/Szentkirály/2026/hagyma_2026-03-01_{orto,termal}.jpg`, adat:
`locations.szentkiraly.photos2026` (`lib/data.ts`). A csúszka új jelölései: `rects` (felirattal, szaggatott) és
elforgatott `textLabels`; a skála végei szöveggel is megadhatók (`minLabel`/`maxLabel`). A négy külön
`ThermalOverlay`-típus helyett egy közös: `ThermalOverlayData` (`shared/ThermalOverlays`).

2–3. képpár (2026-11-28): `scripts/drone/cut.py` (draft-koordinátás téglalap → 2560 px széles webes pár, hőkép-eltolással), `scripts/drone/align.py` (hőkép–ortó eltolás becslése).

Lakitelek (2026-11-28): `public/images/kutatás_pics/Lakitelek/2026/rozs_2026-{04-10,06-05,07-25}_{orto,termal}.jpg`,
adat: `locations.lakitelek.photos2026`, a 2026-os „Egyéb fotók” blokkban a kévetábla alatt (felhasználói döntés). Egy közös
ablak a tábla keleti végéről (113 × 94 m, mind a 7 parcella). Hőkép-eltolás repülésenként (m): ápr. (−4, +1), jún. (−10,5, +1,2),
júl. (−7,8, +0,8), a fordulónyomokra és bálákra illesztve. Parcellánkénti számok (`scratchpad lk/stats.py`, a fordulók nélkül):
ápr. NDVI I–III 0,80–0,82, IV–VII 0,84–0,86; jún. hőkép I. és II. a leghűvösebb; júl. IV–VI egyértelműen hidegebb;
bálák a teljes táblán I 6, II 6, III 4, IV 8, V 6, VI 7, VII 6. Felhasználói döntés: csak az igazolt állítás kerül ki
(„az I. a leghomogénebb” és „1, 6, 7 a legszebb” nem igazolható a drónképből, ezért kimaradt).

Lakitelek, 2. kör (felhasználó, 11-28): parcellák halvány határvonallal (`lines[].subtle`), a római szám arany az ásógépes,
szürke a hagyományos művelésnél (`textLabels[].tone`), jelmagyarázat a leírás alatt (`PhotoItem.legend`, `PhotoLegend`;
telefonon a beágyazott nézetben rejtve, a teljes képernyős nézet mutatja). Április: ortofotó ↔ **SIPI2** (PIX4Dfields-színek,
nyújtás 0,915–0,965; I–III. magasabb és foltosabb, IV–VII. alacsonyabb és egyenletesebb). Június: a tábla középső része
(draft x 400–861), ahol az I–II. a leghűvösebb (`rozs_2026-06-05_kozep_*`, hőkép −10,5 / −2,0 m). Kimaradt: a méret
(„113 × 94 m”) és az NDVI-számok.

**Lakitelek javítás (11-28):** az áprilisi és a júliusi ablak 20 m-rel nyugatabbra (draft x 1160–1621), mert a jobb sarokban
mozaikszél (nincs adat) volt; AI-val nem töltjük ki, mert mérési adatot találna ki. Fájlok: `rozs_2026-04-10_v3_*`, `rozs_2026-07-25_v2_*`.

**Paradicsom (Szentkirály, 11-28):** új blokk a paradicsom fejezet végén (`paradicsom-fotok`, `SzentkirályPhotosPage site="tomato"`,
adat: `locations.szentkiraly.tomatoPhotos2026`). Ablak: a geodéziai toronytól keletre, draft x 625–1149, y 104–540 (122 × 102 m);
felül (É) ásógépezett, alul (D) kombinátorozott, határ y 44 %. Ellenőrzött állítások az ablakban:
április: felszíni érdesség szórása 0,22 vs 0,46 (ásógép egyenletesebb), hőkép 5 m-es szórás 0,039 vs 0,048;
május: ásógépes talaj melegebb (0,50 vs 0,41 a színskálán), az egyenletesség nem különbözik (0,070 vs 0,072), ezért nem állítjuk;
július: GNDVI 0,745 vs 0,729, szórás 0,023 vs 0,026 („valamivel magasabb és egyenletesebb”, nem „sokkal”).
Hőkép-eltolás: április −0,3 m; május a táblán megnyúlt (+3,2 m fent, −3,3 m lent, `cut.py` 3. eltolás-értéke); a júliusi hőkép
(ásógép hűvösebb lomb: 0,07 vs 0,13) negyedik képpárként kint van (`paradicsom_2026-07-25_termal.jpg`, eltolás 1,7 / 12,5 / −3,7 draft px; a művelőutak 55 és 67 %-nál egyeznek).

**Elforgatás, 2025-ös jelölés (11-28):** a lakiteleki és a paradicsomos képpárok 90°-kal elforgatva (`cut.py`, `ROTATE=ccw`),
a parcellák függőlegesek, I. / ásógépezett sáv balra, mint 2025-ben. Jelölés a 2025-ös mintára: arany nyíl parcellacsoportonként
(I. | II–III. | IV–V. | VI–VII.), fölötte a szám, alatta „Ásógépezett / Kombinátorozott felület”; halvány függőleges parcellahatárok
(`verticalLines[].subtle`). Az állításkeretek („Hűvösebb” stb.) kimaradtak, az állítás a leírásban van. Kivágás: Lakitelek ápr. és
júl. draft x 1250–1546, jún. 500–796 (94 × 72 m); paradicsom draft x 700–1035 (102 × 78 m). Fájlok: `*_r_*.jpg`.

**Lakitelek, három időpont (12-01, felhasználó):** az áprilisi ortofotó ↔ SIPI2 pár helyett `LakitelekFieldStrips` (B1 változat, görgetés nélkül):
egy egész táblás kép, helyben váltott dátum (ápr. / jún. / júl.), Fotó / NDVI, parcellaválasztó, alatta azonos tengelyen az NDVI-görbe; a részletek lenyithatók.
A 11-30-i kétcsúszkás blokk kikerült; az ott mért számok (12 / 4 / 19 %, r 0,11 / 0,44, RGB zöld index) hibásak voltak.
Mérés: `scripts/drone/indices.py` és `ndvi_strips.py` (Pix4Dfields NDVI-réteg, dátumonként saját skála; az abszolút érték két dátum közt nem hasonlítható).
Foltok ápr.–jún. r 0,88 (95 %: 0,80–0,91, parcellaátlag levonva, 10 m-es blokk); parcella a mintázat 30 / 21 %-a; szomszédos parcellák r 0,71–0,91.
35 GPS-pont, parcellán belül: ápr. NDVI és a máj. 19-i nedvesség r 0,64 (10 cm), 0,60 (20 cm); a lazult réteg −0,23 / −0,29 (nem kimutatható).
Július: tarló, NDVI nem értelmezhető. Fejlődési stádium és kalibráció nincs feljegyezve, a szöveg nem állít róluk semmit.
Fájlok: `rozs_*_sav.jpg`, `rozs_*_sav_ndvi.jpg`, `src/lib/lakitelek-ndvi.ts`.
