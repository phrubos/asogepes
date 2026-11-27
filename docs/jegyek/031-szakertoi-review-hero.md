# 031 · Szakértői review – főoldali hero

**Státusz:** folyamatban · **Létrehozva:** 2026-11-23 · **Méret:** M

## Cél

Az első szakértői átnézés (egyetemi kutató, 2026-11) hero-pontjai: a régi kereskedő neve ne látsszon a videón,
az Agroskill a saját logójával jelenjen meg, egységes szóhasználat (tenyészév), és a „kísérleti tábla” szám
a „Szentkirályon kettő” sor nélkül.

## Hatókör

- `home/Hero.tsx`, `Hero.module.css`; a hero videói és a poszter (`public/videos/hero_*.mp4`, `public/images/hero-poster-frame.jpg`).
- „tenyészidő” → „tenyészév” mindenhol (16 hely a `src`-ben + `docs/forditas/szojegyzek.md`); az angol „growing season” marad.
- Asztali és mobil.

## Nem nyúlunk hozzá

- A hero többi eleme (cím, alcím szövege a szócserén túl, gomb, tenyészév-kártya).

## Döntések

- 2026-11-23: matrica beillesztése a videóba (követés + kompozit) kipróbálva, a felhasználó elvetette (természetellenes fény, mozgás). Helyette: csak a régi név eltávolítása a videóból (desktop: „Agrar Landtechnik”, mobil: a piros „A” csík), szkriptek: `scripts/video/hero-agroskill-decal/`.
- 2026-11-23: az Agroskill a hero jelvényében, logóval (A változat): a szöveges „Neumann János Egyetem × Agroskill Kft.” helyett a két partner saját logója.
- 2026-11-23: „tenyészidő” helyett „tenyészév” (felhasználó).
- 2026-11-23: a „Szentkirályon kettő” alcím törlendő a hero „4 kísérleti tábla” számáról.
- 2026-11-23: lábléc — az NJE oszlop a KVK Talaj- és Növényvizsgáló Laboratórium (cím, telefon, e-mail, link a labor oldalára, `src/lib/contact.ts`); a logók a saját elérhetőségeik fölé kerüljenek: https://claude.ai/artifact/95UXN28Vx3HacCcSAvKStJ · választott: **B / 2 partnerkártya** (a talaj-háttér és a közösségi ikonok maradnak; desktopon a külön logóoszlop megszűnt, telefonon a meglévő E-változat marad)

## Változatok (csak új vizuális blokknál)

- Partner-elhelyezés: https://claude.ai/artifact/E5gnQE3UuPxKg7x6xj6wSs · választott: A (logós jelvény)
- Kísérleti tábla szám: https://claude.ai/artifact/EVx7ENsmYKy7UmQvbW6oh3 · választott: **2** („Ásógép és kontroll” alcím; telefonon harmadik, teljes szélességű sor)
- Nyugodtabb hero (rendezett tömb + talajhatár a hero alján): https://claude.ai/artifact/SG8R1QaLKuK9XBGEuGFDSz · választott: **1** (aranyvonal a hero alján; a főoldali lábléc saját vonala elhagyva, hogy ne legyen dupla)

## Nyitott kérdések

- [x] „4 kísérleti tábla”: 2. változat
- [x] Tömör NJE jelvény: nem kell, a logó olvasható (felhasználó, 2026-11-23)
- [ ] A `/kutatas` hero is írja a „Szentkirályon kettő” részletet — ott is törlendő?
- [ ] A csak-eltávolított videó mozgásban rendben van-e (felhasználói átnézés a dev szerveren)?

## Kész, ha

- [ ] Nincs „tenyészid” a `src`-ben (grep üres)
- [ ] A hero jelvénye a két logó; 1440 px-en 30/26 px, 390 px-en 22/19 px magas
- [ ] A „Szentkirályon kettő” nem szerepel a heroban
- [ ] `npx tsc --noEmit` hibamentes (src), `layout-check.js`, `token-check.js`, `hero-check.js` zöld
- [ ] Szemmel: képernyőkép 390 és 1440 px-en

## Eredmény

(kitöltés a végén)
