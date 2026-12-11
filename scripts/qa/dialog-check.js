// Fails (exit 1) when an overlay is not a keyboard-proof modal dialog (ticket 038, Modern Web Guidance: dialog):
// the opener is reached and opened by keyboard (Enter), focus lands on Close inside role="dialog" aria-modal,
// 15 Tab presses (and 15 Shift+Tab) never leave it, Esc closes it and focus returns to the opener.
// Also: the Lakitelek 3D chart issues no WebGL draw calls while scrolled out of view.
// usage: node scripts/qa/dialog-check.js [baseUrl] [width]   (default http://localhost:3100, 1440)
const path = require('path')
const { chromium } = require(path.resolve('node_modules/@playwright/test'))
const base = process.argv[2] || 'http://localhost:3100'
const width = Number(process.argv[3]) || 1440
let failed = 0
const ok = (msg, pass) => { console.log(`${pass ? 'PASS' : 'FAIL'}  ${msg}`); if (!pass) failed++ }

const CASES = [
  { name: 'ImageLightbox (/technologia model photo)', url: '/technologia', opener: '[role="button"][aria-label^="Nagyítás: 38SX"]' },
  { name: 'ImageLightbox (/kutatas manometer)', url: '/kutatas', opener: '[role="button"][aria-label="Nagyítás: manométer"]' },
  { name: 'ImageLightbox (/problema cultivator)', url: '/problema', opener: '[role="button"][aria-label="Nagyítás: Nehézkultivátor"]' },
  { name: 'PhotoViewerModal (/kutatas photos)', url: '/kutatas', opener: '[class*=PhotoViewer_expandButton]' },
  { name: 'Lakitelek 3D fullscreen', url: '/kutatas', opener: '[class*=LakitelekChartPage_fullscreenButton]' },
]

// scroll down a screen at a time until the element exists (sections mount as they come near), then centre it
async function reach(page, selector) {
  for (let i = 0; i < 60; i++) {
    const hit = await page.evaluate((s) => { const e = document.querySelector(s); e?.scrollIntoView({ block: 'center' }); return !!e }, selector)
    if (hit) { await page.waitForTimeout(1500); await page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center' }), selector); await page.waitForTimeout(800); return true }
    await page.evaluate(() => window.scrollBy(0, innerHeight)); await page.waitForTimeout(300)
  }
  return false
}

const state = (page) => page.evaluate(() => {
  const d = document.querySelector('[role="dialog"][aria-modal="true"]')
  const a = document.activeElement
  return { open: !!d, inside: !!(d && d.contains(a)), label: a?.getAttribute('aria-label') || a?.tagName }
})

async function run(page, c) {
  await page.goto(base + c.url, { waitUntil: 'load', timeout: 90000 })
  await page.waitForTimeout(2500)
  if (!(await reach(page, c.opener))) return ok(`${c.name}: opener ${c.opener} found`, false)
  const focusable = await page.evaluate((s) => { const e = document.querySelector(s); e.focus(); return e === document.activeElement }, c.opener)
  await page.keyboard.press('Enter')
  await page.waitForTimeout(700)
  const s = await state(page)
  ok(`${c.name}: opener takes focus, Enter opens a dialog, focus on "${s.label}"`, focusable && s.open && s.inside && /Bezárás|Close/.test(s.label))
  let leaked = 0
  for (const key of ['Tab', 'Shift+Tab']) {
    for (let i = 0; i < 15; i++) { await page.keyboard.press(key); if (!(await state(page)).inside) leaked++ }
  }
  ok(`${c.name}: Tab / Shift+Tab stay inside (${leaked} of 30 escaped)`, leaked === 0)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(700)
  const back = await page.evaluate((s) => document.querySelector(s) === document.activeElement, c.opener)
  ok(`${c.name}: Esc closes and focus returns to the opener`, !(await state(page)).open && back)
}

async function offscreen3D(page) {
  await page.addInitScript(() => {
    window.__draws = 0
    for (const C of [WebGLRenderingContext, WebGL2RenderingContext]) {
      for (const m of ['drawElements', 'drawArrays']) {
        const f = C.prototype[m]
        C.prototype[m] = function (...a) { window.__draws++; return f.apply(this, a) }
      }
    }
  })
  await page.goto(base + '/kutatas', { waitUntil: 'domcontentloaded', timeout: 240000 })
  await page.waitForTimeout(4000)
  if (!(await reach(page, '[class*=LakitelekChartPage_playButtonContainer] button'))) return ok('3D chart: load button found', false)
  await page.evaluate(() => document.querySelector('[class*=LakitelekChartPage_playButtonContainer] button')?.click())
  await page.waitForTimeout(3000)
  // loading the model can move the block (the season switch above it): bring the canvas itself into view
  if (!(await reach(page, '[class*=LakitelekChartPage] canvas'))) return ok('3D chart: canvas found', false)
  const d0 = await page.evaluate(() => window.__draws)
  await page.waitForTimeout(1000)
  const visible = (await page.evaluate(() => window.__draws)) - d0
  // let the smooth scroll and the IntersectionObserver settle, then watch for 3 s
  await page.evaluate(() => window.scrollBy(0, -3 * innerHeight))
  await page.waitForTimeout(3000)
  const d1 = await page.evaluate(() => window.__draws)
  await page.waitForTimeout(3000)
  const hidden = (await page.evaluate(() => window.__draws)) - d1
  const where = await page.evaluate(() => Math.round(document.querySelector('[class*=LakitelekChartPage] canvas').getBoundingClientRect().top))
  ok(`3D chart: draws in 1 s on screen ${visible}, in 3 s off screen ${hidden} (canvas top ${where} px)`, visible > 0 && hidden === 0)
}

;(async () => {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width, height: width > 1024 ? 900 : 844 } })
  for (const c of CASES) {
    try { await run(page, c) } catch (e) { ok(`${c.name}: ${e.message.split('\n')[0]}`, false) }
  }
  await page.close()
  try { await offscreen3D(await browser.newPage({ viewport: { width, height: 900 } })) } catch (e) { ok(`3D chart: ${e.message.split('\n')[0]}`, false) }
  await browser.close()
  console.log(failed ? `\n${failed} failed` : '\nall passed')
  process.exit(failed ? 1 : 0)
})()
