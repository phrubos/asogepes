# 037 · Fejlesztői kézjegy a © sorban

**Státusz:** folyamatban · **Létrehozva:** 2026-12-03 · **Méret:** M

## Cél

A fejlesztő (Hrubos Péter) neve halkan, de megtalálhatóan ott legyen minden oldalon: a lábléc © sorának végén „Web és design: Hrubos Péter”, rámutatásra / koppintásra / billentyűre a sor fölötti vonal jobb vége arannyá húzódik, fölötte keret nélkül megjelenik az e-mail.

## Hatókör

- Új: `shared/DeveloperCredit/*`, `public/humans.txt`.
- `shared/ContactFooter/ContactFooter.{tsx,module.css}`: asztalon a `.legal` sor (a © és az „2025-től” egy szövegben, jobbra a kredit), telefonon a © sor alatt (`.sCredit`).
- Metaadat: `authors` / `creator` a két gyökér-layoutban.

## Nem nyúlunk hozzá

- Partnerkártyák, PageEnd, főoldali Footer szerkezete. Hero, menü: oda nem kerül név.

## Döntések

- 2026-12-03: először a D + E (alapkőzet-sáv + lenyíló kolofon) épült meg; a felhasználó elvetette: a függönyszerűen feljövő lábléc után a még nyitogatandó földréteg „nem ér véget”, a design kusza. Helyette: A változat.
- 2026-12-03: a felugró névjegykártya (buborék) is AI-sablonnak hatott; négy doboz nélküli felfedésből (R1–R4) a felhasználó az R3 „Horizontvonal”-at választotta. Portré így nem kell.
- 2026-12-03: az arany karikás „HP” monogram is kikerült (AI-sablon hatás, ui-design-review); a kredit a © sor saját betűjével, méretével és tónusával íródik, egyetlen aláhúzott névvel.

## Változatok

- Mockup oldal: https://claude.ai/artifact/5tpBm5E1jyvjC2xJxGnfp5 · választott: A (kolofon-sor) + R3 (horizontvonal) · módosítás: monogram és kártya nélkül, a © sor mono betűjével.

## Nyitott kérdések

- [x] LinkedIn link szövegként az e-mail mellett (2026-12-03; ikon helyett, hogy a sor egy betűtípus maradjon és a LinkedIn-kék ne kerüljön a palettába)
- [ ] Portfólió link, ha lesz
- [ ] Partnerek rábólintása (a lábléc közös felület)

## Kész, ha

- [x] Mind a 4 oldalon (hu + en) a © sor végén / alatt látszik a név
- [x] Rámutatás (egér), koppintás, Enter/Space nyit; Esc, kívülre koppintás, fókusz elhagyása zár; zárva a link nem fókuszálható
- [x] Nyitva: arany szakasz a © sor vonalán, fölötte az e-mail (mailto, csak a böngészőben összerakva); nincs doboz
- [x] Csökkentett mozgásnál nincs csúszás
- [x] `layout-check`, `mobile-check`, `type-check`, `token-check`, `touch-check`, `motion-check`, `clip-check` zöld; `tsc` hibamentes
- [x] checker agent (2026-12-03): KÉSZ, vizuális 8/10 — levonás: halvány arany szakasz, ~22 px az e-mail és a kártyák alja között

## Eredmény

(kitöltés a végén)
