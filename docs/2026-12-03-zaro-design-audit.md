# Ásógépes Talajművelés: záró design- és UX-audit

Dátum: 2026-12-03 · Ág: `preview/megrendelo-2026-11` (`9178f2c` + a mai három javítás) · Előzmény: `docs/2026-11-15-ux-design-audit.md` (78 → 84 pont)
Módszer: futó dev szerver (localhost:3000), 1440 × 900 és 390 × 844 px, magyar és angol oldalak. Szkriptek: a `scripts/qa` teljes készlete, axe-core 4 oldalon × 2 szélességen × 2 nyelven, tipográfia- és térközmérés. Skillek: `ui-design-review` (10 dimenzió, 0–10), `ux-heuristics` (Nielsen/Krug, súlyosság 0–4).

## 1. Eredmény

**Design: 84/100 (A, „Design Excellence”)** · **UX: 9/10** · **Akadálymentesség: 10/10** (0 valódi axe-hiba)

A 11-15-én elért 84 pont a 11-15 utáni sok új blokk ellenére (animált helyszíntérképek, NDVI-sávok mért értékekkel, hivatkozáskártya, fejlesztői névjegy, függönylábléc) megmaradt. Az újramérés három kisebb hibát talált az új blokkokban, ezeket ma javítottam (3. fejezet).

## 2. Vizuális design, dimenziónként

| # | Dimenzió | 11-15 eleje | **Záró** | Indok |
|---|---|---|---|---|
| 1 | Vizuális hierarchia | 8 | **8** | Erős főcím, egyetlen arany fő gomb, eredménykártyák (címke → cím → szám → magyarázat). Asztalon a 100vh-s blokkok tetején üres sáv: szándékos döntés (018) |
| 2 | Tipográfia | 8 | **9** | Fraunces / Inter / JetBrains Mono, tartalék betű 0 (csak a fotóvízjel `system-ui`-ja, szándékosan). Folyószöveg medián 15 px minden oldalon és szélességen, sormagasság 1,4–1,6, leghosszabb bekezdés ≤ 68ch. Display-skála (28–56 px) tokenben |
| 3 | Színpaletta | 8 | **8** | Koherens barna–arany, kék nincs, a jelvények egységesen aranyak. 305 kézzel írt színérték a CSS-ben (11-15: 309) |
| 4 | Térközök, levegő | 7 | **8** | Telefonon egy 20 px-es margó (`layout-check` zöld); a 4 px-es rácsra eső térközök aránya a /kutatas-on 66 % → 81–83 % |
| 5 | Vizuális következetesség | 7 | **9** | Egységes kártyafejléc és jelvény, egy évkapcsoló minta, egy lapozós Story-minta; 36 lekerekítés, 55 árnyék (a `token-check` plafonja alatt) |
| 6 | Képek, grafikák | 7 | **8** | Valódi terepfotók hellyel és dátummal, drónpárok, saját SVG-szelvények, 3D-grafikonok, animált helyszíntérképek. A videóknak poszterük van |
| 7 | Layout, rács | 8 | **8** | Bal fejezetsín + tartalom, telefonon sticky szekciósáv és tartalomjegyzék; nincs árva rácscella |
| 8 | Komponensek | 8 | **9** | Saját videóvezérlő (44 px), szegmensválasztó, lapozók, csúszkák; minden interakció tappal és billentyűvel is működik (`touch-check`) |
| 9 | Arculat, személyiség | 9 | **9** | Egyedi földszín-világ, talajszelvény-lábléc, mono adatnyelv, partnerlogók |
| 10 | Kortárs színvonal | 8 | **8** | Sötét, szerkesztői hangulat, takarékos mozgás, reduced motion mindenhol kezelve |
| | **Összesen** | **78** | **84** | |

Pontozási sáv: 70–79 B (Professional), 80–89 A (Design Excellence), 90+ A+ (kiemelkedő).

## 3. Mai újramérés: talált hibák és javításuk

| # | Hiba | Hol | Súly. | Javítás |
|---|---|---|---|---|
| F1 | `aria-prohibited-attr` ×8: a grafikonpontok fókuszálható tapintási köre `aria-label`-t kapott szerep nélkül, így a képernyőolvasó nem olvassa fel az értéket | `experiment/story/PointTip.tsx` (Story-grafikonok) | 2 | `role="img"` a fókuszálható körön |
| F2 | `landmark-unique`: a talajhőmérséklet-grafikon mélységsávjai `<section aria-label>`-ként tájékozódási pontot alkottak, és a 2025/2026-os grafikonban ismétlődtek | `experiment/TemperatureSeriesChart.tsx` | 1 | `<div role="group">`, a felirat marad |
| F3 | 142 karakteres sor asztalon: a lakiteleki NDVI-sávok bevezetője a teljes kártyaszélességen futott | `LakitelekFieldStrips.module.css .body` | 1 | `max-width: 68ch` (a háromoszlopos alapozó-szöveget nem érinti) |

Javítás után: axe 0 valódi hiba mind a 12 mérésen; leghosszabb bekezdés 86 kar. (a szkript 0,5 em/karakter becslése; valójában ≤ 68ch); `tsc` 0, `layout-`, `mobile-`, `token-check` zöld.

## 4. Mérések (2026-12-03)

| Ellenőrzés | Eredmény |
|---|---|
| `mobile-check` | zöld: 360 és 390 px, 0 üres sáv, 0 átfedés, 0 kis célterület |
| `layout-check` | zöld |
| `motion-check` | zöld (főoldal mozdulatlan, nincs automatikus videó, SMIL-eső szünetel) |
| `touch-check` | zöld (13/13) |
| `hero-check` | zöld: cím 253 ms (asztal), 2698 ms (lassú 4G telefon, határ 4000), 0 `.mp4` telefonon |
| `type-check` | zöld: folyószöveg medián 15 px mindenhol, 12 px alatti szöveg 0 |
| `clip-check` | **zöld** (11-15: piros, 17 levágott térképfelirat; a helynevek javítása óta 0) |
| `token-check` | zöld: betűméret 36, lekerekítés 36, árnyék 55, szín 305, átmenet 81 (mind a plafon alatt vagy azon) |
| `nav-check` | menü → Technológia 294 ms, → Kutatás 482 ms, deep linkek rendben. Piros marad a dev szerver streamelése miatti Suspense-álriasztás (ismert, csak QA-buildön mérhető) |
| ESLint | 0 hiba (csak `exhaustive-deps` figyelmeztetések) |
| `tsc --noEmit` | 0 hiba |
| axe-core | 0 valódi hiba (/, /problema, /technologia, /kutatas, /en, /en/research × 1440/390). A 11-15-i 9 kontraszt-álriasztás sem jelent meg |

### 4.1 Tipográfia és térköz, számokban (1440 / 390 px)

| Oldal | Valódi betűméretek | Sormagasság (medián) | Karakter/sor (medián) | 4 px-es rácson | Képernyő |
|---|---|---|---|---|---|
| `/` | 8 / 8 | 1,60 / 1,60 | 61 / 34 | 83 % / 72 % | 1,8 / 2,1 |
| `/problema` | 16 / 15 | 1,40 / 1,55 | 29 / 39 | 83 % / 81 % | 8,6 / 8,4 |
| `/technologia` | 11 / 9 | 1,40 / 1,50 | 82 / 47 | 81 % / 79 % | 8,0 / 6,9 |
| `/kutatas` | 13 / 13 | 1,55 / 1,55 | 40 / 42 | 81 % / 83 % | 34,8 / 35,2 |

A /kutatas nyers mérése 21–23 betűméretet ad, de ebből 8–10 a helyszíntérkép SVG-feliratainak viewBox-egysége (a képernyőn állandó px), nem valódi méret. A valódi skála: 12, 13, 14, 15, 16, 18, 20, 24, 28, 40, 48 px, plusz a Story-kiemelés 14,5 és 19,5 px-e.

## 5. UX-területek

| Terület | 11-15 | **Záró** | Megjegyzés |
|---|---|---|---|
| UX-heurisztikák | 9 | **9** | Fő eredmények a hero után, egy évkapcsoló helyszínenként, javasolt hivatkozás, magyar 404 |
| Mobil mechanika | 9 | **9** | Minden telefonos szkript zöld; a függönylábléc koppintásra sem takarja el az oldalt (12-03) |
| Mobil érthetőség | 8 | **8** | Szakaszsáv + tartalomjegyzék. A /kutatas a 2026-os adatokkal kb. 35 képernyő: hosszú, de fejezetekre bontva navigálható |
| Tipográfia | 9 | **9** | |
| Akadálymentesség | 10 | **10** | 0 valódi axe-hiba a mai javítások után |
| Információs architektúra / SEO | 9 | **9** | sitemap, robots, hreflang (HU/EN), megosztási képek |
| Arculat, tartalom | 9 | **9** | |
| Karbantartás / QA | 8 | **9** | 7 szkript zöld (11-15: 5), a `clip-check` és a `type-check` álriasztása megszűnt |
| Teljesítmény | nincs mérve | nincs mérve | Csak dev szerver; QA-buildön a `perf.js` adna valós számot |

## 6. A 90 pont felé (nem hiba, hanem további lehetőség)

1. **Hierarchia (8):** a /kutatas sok kis mono címkéje és az asztali 100vh-s blokkok üres sávja (ez utóbbi szándékos döntés).
2. **Szín (8):** 305 kézzel írt színérték; tokenekre terelés a következő érintéskor.
3. **Layout (8) és mobil érthetőség (8):** a /kutatas hossza; ha egyszer gond lesz, helyszínenként külön aloldal lehetne.
4. **Kortárs színvonal (8):** a Story-kiemelés két tokenen kívüli mérete (14,5 / 19,5 px).
5. **Teljesítmény:** egy `perf.js`-mérés QA-buildön a végleges domainre költözés előtt.

## 7. Pontszám-történet

| Dátum | Lépés | Design |
|---|---|---|
| 11-15 de. | első pontozás | 78 |
| 11-15 du. | videóposzter, sorhossz, betűtípus-öröklés, axe | 79 |
| 11-15 este | kártyafejlécek, /kutatas térköztokenek (029) | 81 |
| 11-15 | tipográfia, display-skála (030) | 82 |
| 11-15 | saját videóvezérlő, egységes jelvény, tényadat-címkék | 84 |
| **12-03** | **záró újramérés + 3 javítás** | **84** |
