# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Hungarian agricultural research website ("Ásógépes Talajművelés") presenting scientific findings about spade machine soil cultivation for irrigated horticultural crops. Built with Next.js 15, React 18, TypeScript, Framer Motion and CSS Modules (no Tailwind). The `/kutatas` 3D field chart uses plain `three` (no react-three-fiber).

The site is in Hungarian language and uses an earth-tone color palette (browns, greens, golds) with Fraunces (display) and Inter (body) fonts.

## Commands

```bash
npm run dev      # Start development server
npm run build    # Production build (also runs lint + typecheck)
npm run lint     # ESLint (next/core-web-vitals, .eslintrc.json) — 0 errors; only react-hooks/exhaustive-deps warnings remain
npx tsc --noEmit # Typecheck
npm run start    # Start production server
npx playwright test --project=chromium  # E2E tests against http://localhost:3000 (server must already run)
```

QA scripts (`scripts/qa/`, see its README) run against a production build in `.next-qa` on port 3100, so they never clash with `npm run dev`:

```bash
bash scripts/qa/stop-server.sh 3100   # always first: an old server keeps serving the old build
NEXT_DIST_DIR=.next-qa npm run build && NEXT_DIST_DIR=.next-qa npx next start -p 3100
node scripts/qa/clip-check.js    # clipped text at 360/390/1440/1536/1366 px (Git Bash + --pages=/…: prefix MSYS_NO_PATHCONV=1)
node scripts/qa/type-check.js    # body text median >= 15px, no text < 12px
node scripts/qa/hero-check.js    # home hero never blocked by the video
node scripts/qa/nav-check.js     # SSR <h1>, fast menu navigation, ?section= deep links
node scripts/qa/motion-check.js  # prefers-reduced-motion honoured
node scripts/qa/touch-check.js   # hover cards work by tap and keyboard
node scripts/qa/dialog-check.js [url] [width]  # overlays are keyboard-proof modals (focus in, Tab trapped, Esc, focus back); 3D chart idle off-screen
node scripts/qa/perf.js          # FCP/LCP/CLS/TBT report
node scripts/qa/mobile-check.js  # phones (390/360 px): no empty band > 300px, no overlapping text, tap targets >= 44px
node scripts/qa/layout-check.js  # <=1024px: one 20px gutter, left-aligned titles, title gap <= 24px, badge gap <= 16px
node scripts/qa/trace.js <url> "<selector>" [w] [h]  # why an element sits where it does (box/margin/gap of it and its ancestors)
node scripts/qa/token-check.js  # design-token guard: distinct hand-written font-size/radius/shadow/colour/transition values may not rise
node scripts/qa/style-diff.js dump <out.json> && … diff <a.json> <b.json>  # computed-style before/after of every element, 4 pages x 390/1440
```

For a quick check of a CSS change, point the scripts at the dev server instead (`node scripts/qa/layout-check.js http://localhost:3000`); the user usually has `npm run dev` running and prefers that to a QA build. CSS-module classes are hashed: select with `[class*=Component_class]`, accents become `_` (`Szentkir_lyInfoPage`).

Run Python scripts with `py file.py`.

## Architecture

### Page Structure (App Router)
- `/` - Home page: `home/Hero` (poster image; background video only on >=768px without reduced motion / Save-Data; stats, CTA)
- `/problema` - `problem/ProblemScrollLayout`: hero, compaction, ploughing, cultivator sections
- `/technologia` - `solution-v2/TechnologyScrollLayout`: hero, operation principle, models (38SX, 38WX, 40SX), application guide
- `/kutatas` - `experiment/ResearchScrollLayout`: hero, methodology, Szentkirály, Kecskemét, Lakitelek

All three content pages use the shared `shared/ScrollLayout` (window scroll, section/subsection nav, `?section=` deep links).

### Component Organization
```
src/components/
├── home/          # Hero
├── problem/       # ProblemScrollLayout, sections/, pages/, visualizations/ (SVG soil profiles)
├── solution-v2/   # TechnologyScrollLayout, sections/, pages/, HubFolder, ModelSection, ApplicationGuide
├── experiment/    # ResearchScrollLayout, sections/, pages/ (per location), FieldChart3DCanvas
├── layout/        # Navigation, Footer
├── shared/        # ScrollLayout, PhotoViewer, BeforeAfterSlider, ThermalOverlays
├── ui/            # MagneticButton, ImageLightbox, PageBadge, AnimatedNumber, SoilLoader
├── providers/     # MotionProvider (MotionConfig reducedMotion="user")
└── error/         # HydrationErrorBoundary
```

### Data Layer
- Research data (locations, photos, treatments, model details) lives in `src/lib/data.ts`; technology models in `src/lib/technology-data.ts`.
- Some research numbers are still hard-coded inside location page components (`experiment/pages/*`), not in `data.ts` — check both when updating data.

### CSS Modules
Each component has a `.module.css` file. Unused classes were pruned in the 2026 cleanup; when deleting a component, delete its unused CSS too.

### Import Alias
Use `@/` for imports from `src/` directory (configured in tsconfig.json).

## Analysis / audit
- UI/UX, mobile and performance analysis: `docs/2026-10-31-ui-ux-performance-analysis.md`
- Latest scoring (UX 9/10, visual design 84/100): `docs/2026-11-15-ux-design-audit.md`

## Tickets and verification
- Bigger tasks (new feature, new data, animation, multi-page change) get a ticket in `docs/jegyek/` (template `_sablon.md`, workflow in its README); the board `docs/jegyek/tabla.md` lists every open item with status and touched files. Screenshot fixes need no ticket. Keep the board up to date when an item starts or finishes.
- Before calling a ticket or a non-trivial change done, run the `checker` subagent (`.claude/agents/checker.md`, read-only, Sonnet) with the changed files/pages and the ticket's "Kész, ha" list; it verifies on the dev server and reports numbers. Relay its verdict.
- Parallel subagents only for tickets that touch disjoint files (the board's "Fájlok" column).
- A new visual block (section, visualization, animation, card) starts with three mockup variants side by side on one artifact page (390 and 1440 px, existing tokens/fonts/colours); the user picks one, its link goes into the ticket, then build. Not for fixes to existing blocks.
- The checker also gives an advisory 1–10 visual score with reasons. When the user says something feels off but can't name it, first describe the block back (layout, sizes, fonts, colours, spacing) so they can point at the exact part.

## Skills
Project skills live in `.agents/skills/` (mirrored in `.claude/skills/`, lock: `skills-lock.json`): ux-heuristics, ui-design-review (visual design score: 10 dimensions incl. typography, spacing, hierarchy, 0–10 each), performance-optimization, information-architecture, design-motion-principles, review-animations, find-animation-opportunities, animation-vocabulary, emil-design-eng, apple-design, systematic-debugging, verification-before-completion, writing-plans, executing-plans, and the local **ui-fix-from-screenshot** (the workflow for "this looks wrong" screenshots: trace, fix at the right breakpoint, prove with numbers) and **asogepes-brand** (palette, fonts, partner logos and Hungarian voice for share images, films, slides and other off-site outputs).

**Must load before editing** (skills are skipped otherwise): before writing or changing UI code (`*.tsx`, `*.module.css`, `globals.css`) for a dialog/overlay, images/LCP, video, scroll or entrance animation, forms, accessibility, security headers or a render loop, run `modern-web-guidance` (search → retrieve; ticket 038 holds the 2026-12-09 audit). For a "this looks wrong" screenshot load `ui-fix-from-screenshot`; for copy, colours or anything off-site load `asogepes-brand`. The guides are vanilla HTML/CSS: the rules in this file win where they disagree (e.g. Framer entrances, tokens, desktop unchanged).

Mods (`.claude/mods/`, see its README): `asogepes-qa` (status line, `/ellenoriz`, `/mehet`, layout-check reminder) and `asogepes-elotte-utana` (`/elotte-utana` before/after pane; `scripts/qa/snap.js`).

Hook: `.claude/hooks/css-guard.js` runs after every Edit/Write of a `*.module.css` and reports, for the newly added lines only, `transition: all`, fonts below 12px, `max-height` queries without `min-width: 1025px`, and `height: 100%`.

## Design Notes

- Avoid blue/indigo colors - use earth tones per globals.css. The partners (Neumann János Egyetem, Agroskill Kft.) appear only through their own logos (`src/lib/partners.ts`, `public/images/partners/`); their brand colours (Agroskill navy/yellow) stay inside the logos
- Respect `prefers-reduced-motion` in every animation (`useReducedMotion` from `@/hooks/useReducedMotion`; Framer's `MotionConfig` skips transforms but not opacity)
- Hover-revealed content must also open by tap and keyboard: use `useDisclosureTrigger` (`@/hooks/useDisclosureTrigger`). A clickable non-button (photo frame) gets `pressable()` (`@/lib/pressable`); a custom overlay gets `role="dialog"` `aria-modal` and `useModalFocus` (`@/hooks/useModalFocus`); a render loop pauses off-screen
- Text: no font-size below 0.75rem (12px); body text at least 0.9375rem. Sections grow with content (`min-height`, not fixed `height` + `overflow: hidden`)
- Phones/tablets (<=1024px) have their own patterns, desktop is unchanged: `shared/ScrollLayout/MobileSectionBar` (sticky bar + contents sheet), `shared/HeroTopicList` (hero topics), `problem/StaticChallenge` (hover cards shown as a list). Gate JS with `useMediaQuery` (`@/hooks/useMediaQuery`, null until mounted); pause loops off-screen with `useLoopActive`. Put `mobile-static` on Framer entrances that would hide content until scrolled. Laptop `@media (max-height: …)` rules must also say `and (min-width: 1025px)` or they hit tall phones. Shortening a block near the top can pull a heavy section into the `content-visibility` render range at load — check mobile TBT (`perf.js`) after such changes. `MagneticButton` takes `href` to render a link (never wrap it in `<Link>`)
- Phone/tablet layout rules (user decisions, 2026-11-01): one 20px gutter (the `ScrollLayout_section` padding; inner frames add no horizontal padding and no narrower centred `max-width` box); titles, badges and labels align left (exception: the partner logos at the page end, `shared/PageEnd`, are centred like the home footer); 16px from a title to its content and 12px from a badge to its content, set in one place (container `gap`, title margin 0). Check with `layout-check.js`
- Framer + CSS: never put `transition: all` on an element Framer animates (the CSS transition lags behind Framer's inline transform and the element jumps when the entrance ends); don't animate `scale` on crisp icons (pixel snap at the end)
- `height: 100%` against a parent that only has `min-height` resolves to 0 (the 3D canvas and the fullscreen photo broke this way): fill with `position: absolute; inset: 0` or a grid row
- Photo overlays (`ThermalOverlays`, `BeforeAfterSlider`) use `%` coordinates for the desktop crop: in mobile previews (`[data-preview]`) they are hidden, the fullscreen `PhotoViewer` shows them
- In a `flex-direction: column` container vertical centring comes from `justify-content`; a laptop rule that centres content in the leftover height leaves a big band under the title
- Fonts come from `next/font` in `app/layout.tsx` (`--font-inter`, `--font-fraunces`, `--font-mono`); don't add CSS `@import` font URLs
- Use the tokens in `globals.css` instead of new literals: `--text-xs…3xl` (12–24px), display `--text-4xl…8xl` (28–56px), `--radius-sm/md/lg/xl/pill/round`, `--space-*`, `--color-*`, motion `--dur-fast/base/slow` + `--ease-out`. `--space-4xl/5xl` shrink below 1600px, so a fixed 96/128px stays a literal. `token-check.js` fails when a new one-off value appears
