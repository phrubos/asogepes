# 038 · Modern Web Guidance audit (Chrome csapat útmutatói)

**Státusz:** kész, jóváhagyásra vár · **Létrehozva:** 2026-12-09 · **Méret:** M

## Cél

A Chrome csapat `modern-web-guidance` skilljével (`.agents/skills/modern-web-guidance`, ~200 útmutató) átnéztük a kódot. Csak azokat a hibákat javítjuk, amelyeket a látogató is érez (billentyűzet, képernyőolvasó, akku, biztonság), a kinézet nem változik.

## Hatókör

- Az audit csak olvasott, kódot nem módosított. Lefutott a `legacy-scan src --json` (52 szabály, 243 fájl, 8 találat). Kézzel átnéztük a `dialog`, `platform-controls-dismiss-dialog`, `optimize-image-priority`, `lazy-load-video-and-audio`, `efficient-background-processing`, `motion`, `security`, `privacy`, `responsive-table`, `accessibility` és `defer-rendering-heavy-content` útmutató szerint.
- Asztali és mobil nézet is.

## Nem nyúlunk hozzá

- A kinézethez: színek, betűk, elrendezés, animációk időzítése.
- A `main` ághoz, amíg a megrendelő átnézése tart: minden az `audit/modern-web-guidance` ágon készül.

## Találatok (prioritás szerint)

### P1 – a látogató érzi

1. **`ImageLightbox` nem dialógus a kisegítő technológiák szerint.** 7 oldal használja: módszertan, talajélet, Combi, térfogattömeg, kultivátor, szántás, gépkártyák. Nincs `role="dialog"` / `aria-modal`, nem viszi a fókuszt a bezárás gombra, nincs Tab-csapda, és záráskor nem adja vissza a fókuszt a megnyitó elemnek. Az Esc működik (`ImageLightbox.tsx:124`). Javítás: a `PhotoViewerModal` mintája (`role="dialog"`, `aria-modal`, fókusz a bezárásra), plusz fókusz-visszaadás. A natív `<dialog>`-ra váltás csak akkor kell, ha a Framer exit-animáció megtartható vele (útmutató: `dialog`, Rule 1).
2. **Lakitelek 3D teljes képernyő (`LakitelekChartPage.tsx:282`) ugyanígy.** Portálban nyílik, de nincs `role="dialog"`, nem kerül bele a fókusz, és a háttér Tab-bal elérhető marad.
3. **A `PhotoViewerModal`-ban nincs Tab-csapda.** Van `role="dialog"`, `aria-modal` és fókusz a bezárás gombra, de Tab-bal ki lehet lépni a háttérbe. A `MobileSectionBar` már csinál ilyet (`MobileSectionBar.tsx:57`), azt lehet átvenni. A két `console.log` élesben is fut (`PhotoViewerModal.tsx:81`, `:124`; a görgetés-naplózás minden görgetésnél ír a konzolra): törölni kell.
4. **A 3D grafikon képkockánként renderel akkor is, ha nem látszik** (`FieldChart3DCanvas.tsx:733`, `requestAnimationFrame` megállás nélkül). Ez elhasználja a telefon akkuját és a CPU-t, a többi oldalrész INP-jét is rontja. Javítás: `useLoopActive` (amit a `Hero` és az `AboveBelowGround` már használ), vagy csak akkor rendereljen, ha mozgás, intro vagy WASD van (útmutató: `efficient-background-processing`). A WASD-figyelő az egész `window`-ra fut, ezért a „w/a/s/d” gomb bárhol az oldalon mozgatja a kamerát: csak fókuszban lévő vásznon kellene működnie.

### P2 – biztonság / adatvédelem (nem látszik)

5. **Nincsenek biztonsági fejlécek** (`next.config.js`, `vercel.json`). Könnyen bevezethető, kockázat nélkül: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (kamera, mikrofon, helymeghatározás tiltva), `frame-ancestors 'none'` (vagy `X-Frame-Options: DENY`). A teljes CSP (nonce a Next inline szkriptjeihez) külön döntés, mert a statikus oldalakat dinamikussá teszi. Útmutató: `security`.

### P3 – kis modernizálás (legacy-scan)

6. Görgetősáv: `globals.css:254–268` és `LakitelekChartPage.module.css:383–391` csak `::-webkit-scrollbar`-t használ. Hozzá kell adni a szabványos `scrollbar-color` / `scrollbar-width` tulajdonságokat (Firefoxban most alapértelmezett sávot mutat), a webkit-szabályok pedig mehetnek `@supports not (scrollbar-color: auto)` alá. Chrome 121+ a szabványos tulajdonságot használja: ellenőrizni kell, hogy a sáv kinézete nem változik-e.
7. `ScrollLayout.tsx:481, 483`: `[...x].reverse().find()` helyett `findLast()`.
8. `FieldMapCard.tsx:166`: `svg.innerHTML = ''` helyett `svg.replaceChildren()`.

### Ellenőrizni (nem biztos hiba)

- `priority` (preload + `fetchpriority=high`) a nem első képernyős képeken: `MethodologyPage.tsx:102`, `LakitelekRyeBoard.tsx:422`, `ModelSection.tsx:297`, `CultivatorProblemsPage.tsx:104`, `PloughingEffectsPage.tsx:231`. Ha `?section=` linkkel nem ezek az LCP-k, akkor elveszik a sávszélességet a valódi LCP elől (útmutató: `optimize-image-priority`). A `perf.js` mutassa meg, előtte/utána.
- Rendben van, nem kell hozzányúlni: a videók `preload="none"`-nal töltődnek, a hero videó csak ≥768 px-en indul, a táblázat (`FurtherMeasuresPage`) `scope`-ot használ, a `MobileSectionBar` lapja Esc-re és Tab-ra is helyesen viselkedik.

## Döntések

- 2026-12-09: a skill telepítve (`npx skills add … --skill modern-web-guidance`), audit külön ágon, a dizájn nem változik (felhasználó).
- 2026-12-09: a javaslat szerint javítunk: P1 + egyszerű fejlécek + P3 (felhasználó).

## Nyitott kérdések

- [x] Melyik pontokat javítsuk → P1 mind, P2 csak az egyszerű fejlécek, P3 mind (felhasználó, 2026-12-09)
- [x] Teljes CSP → nem, csak az egyszerű fejlécsor
- [ ] A `priority` képek (lásd „Ellenőrizni”) mérése `perf.js`-sel: külön, a megrendelői átnézés után

## Kész, ha

- [ ] Billentyűzettel: a lightbox, a 3D teljes képernyő és a PhotoViewer megnyitásakor a fókusz bekerül, Tab-bal nem jut ki, Esc zár, a fókusz visszakerül a megnyitóra (checker, mindhárom 1440 és 390 px-en)
- [ ] A 3D vászon képernyőn kívül nem hív `requestAnimationFrame`-et (Performance trace vagy számláló)
- [ ] `curl -I` a fejléceket mutatja (5. pont)
- [ ] `legacy-scan src` 0 releváns találat
- [ ] `style-diff.js` dump előtte/utána: a görgetősávon kívül nincs eltérés
- [ ] `npx tsc --noEmit` és `npm run lint` hibamentes; `perf.js`, `motion-check.js`, `touch-check.js` zöld
- [ ] Szemmel: képernyőkép 390 és 1440 px-en

## Eredmény

2026-12-09, `audit/modern-web-guidance` ág:

- Új `useModalFocus` hook (`src/hooks/useModalFocus.ts`): megnyitáskor a fókusz a Bezárás gombra kerül, a Tab bent marad, záráskor a fókusz visszakerül a megnyitóra. Ezt használja az `ImageLightbox` (most már `role="dialog"`, `aria-modal`), a `PhotoViewerModal` és a Lakitelek 3D teljes képernyő (most már `role="dialog"`, `aria-modal`). A két `console.log` törölve.
- **Audit közben talált:** a képnagyítót öt helyen csak egérrel lehetett megnyitni (kattintható `div`: módszertan manométer + penetrométer, kultivátor, szántás, gépkártya). Most `pressable()` (`src/lib/pressable.ts`) kezeli: `role="button"`, `tabIndex`, név, Enter/Space. A kinézet nem változott.
- 3D vászon: `IntersectionObserver` megállítja a render-ciklust a képernyőn kívül, és ott a WASD sem mozgat (űrlapmezőben sem). Mérés: a képernyőn 462–924 rajzolás/s, a képernyőn kívül 3 s alatt 0 (1440 és 390 px).
- Fejlécek (`next.config.js`): `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options: DENY`, CSP `frame-ancestors 'none'; base-uri 'self'; object-src 'none'`. `curl -I` mutatja őket.
- Görgetősáv: a szabványos `scrollbar-color` / `scrollbar-width` csak ott él, ahol nincs `::-webkit-scrollbar` (Firefox), így Chrome-ban és Safariban semmi sem változik. `findLast()`, `replaceChildren()`.
- Ellenőrzés: `legacy-scan src` 0 találat; új `scripts/qa/dialog-check.js` minden pontja zöld 1440 és 390 px-en; `layout-`, `token-`, `touch-`, `motion-check` zöld; `tsc` és `lint` 0 hiba.
