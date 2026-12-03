'use client'

import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import Image from 'next/image'
import { ChevronDown } from 'lucide-react'
import { bilingual } from '@/lib/i18n/config'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { NDVI_APRIL, NDVI_FROM_M, NDVI_JUNE, NDVI_LENGTH_M, NDVI_SCALE, NDVI_STEP_M } from '@/lib/lakitelek-ndvi'
import PhotoCredit from '@/components/ui/PhotoCredit/PhotoCredit'
import type { PhotoLegendData } from '@/components/shared/PhotoViewer/PhotoLegend'
import { BadgeIcon } from '../CropIcon'
import SeasonOnly from '../season/SeasonOnly'
// Same header as the other /kutatas blocks: badge + year, white title
import page from './LakitelekPhotosPage.module.css'
import styles from './LakitelekFieldStrips.module.css'

const DIR = '/images/kutatás_pics/Lakitelek/2026'
const DATES = ['2026-04-10', '2026-06-05', '2026-07-25']
/** plot borders, % of the height, I. on top (scripts/drone/strips.py) */
const BORDERS = [1.6, 17.6, 30.7, 44.5, 57.9, 71.6, 84.2, 98.6]

const TEXT = bilingual(
  {
    title: 'Ugyanaz a tábla három időpontban',
    lead: 'A foltok áprilisban és júniusban ugyanott vannak, és átnyúlnak a parcellahatárokon. Az NDVI a zöld növényzetet jelző vegetációs index: magasabb, ahol sűrűbb, zöldebb az állomány.',
    date: 'Időpont',
    view: 'Nézet',
    photo: 'Fotó',
    plots: 'Parcella',
    all: 'Mind',
    dates: ['2026. április 10.', '2026. június 5.', '2026. július 25.'],
    short: ['Április 10.', 'Június 5.'],
    short3: 'Július 25.',
    julyNdvi: 'Tarló, bálák: itt az NDVI már nem a rozst mutatná.',
    altPhoto: 'a tábla felülnézetből',
    altNdvi: 'a tábla NDVI-térképe',
    stretched: 'A kép keresztben nyújtva.',
    weak: 'alacsonyabb NDVI',
    strong: 'magasabb NDVI',
    curve: 'Ahol áprilisban alacsonyabb volt az NDVI, ott többnyire júniusban is.',
    axis: 'NDVI',
    read: (a: string, j: string) => `NDVI áprilisban ${a}, júniusban ${j}`,
    noData: 'táblavég, itt nincs adat',
    ends: ['tábla eleje', 'tábla vége'],
    curveAll: 'A hét parcella átlaga',
    match: (r: string) => `Az ábrán a két vonal egyezése r = ${r} (az 1 a teljes egyezés).`,
    guide: 'Hely a tábla hosszában, méter',
    basis: 'Mire alapozzuk?',
    body: [
      'Az alacsonyabb NDVI oka lehet ritkább állomány, kisebb klorofilltartalom vagy korábbi sárgulás, ezeket az index nem különíti el. A görbék a drónnal mért NDVI-t mutatják közös tengelyen, a parcella 5 méteres szakaszainak átlagát (Mind: a hét parcella átlaga); júniusban az egész táblán alacsonyabb volt, mint áprilisban. A térkép színei viszont dátumonként saját skálán futnak (április: NDVI 0,73–0,91, június: 0,41–0,70), hogy a táblán belüli különbségek látsszanak, ezért a két térkép színei egymással nem hasonlíthatók össze.',
      'A 35 mérési ponton a parcellákon belül az áprilisi NDVI a május 19-i talajnedvességgel függ össze (10 cm: r = 0,64, 20 cm: r = 0,60), a lazult réteg mélységével nem volt kimutatható kapcsolata.',
      'A parcellák közti különbség a mintázat 30%-át (április), illetve 21%-át (június) adja. Művelésenként egy parcella volt, és a talaj is változik a táblán keresztben, ezért a művelés és a talaj hatása ezekből a képekből nem választható szét.',
    ],
    credit: 'Lakitelek, 2026. április–július',
  },
  {
    title: 'The same field at three dates',
    lead: 'The patches are in the same places in April and June, and they run across the plot borders. NDVI is a vegetation index that indicates green vegetation: it is higher where the stand is denser and greener.',
    date: 'Date',
    view: 'View',
    photo: 'Photo',
    plots: 'Plot',
    all: 'All',
    dates: ['10 April 2026', '5 June 2026', '25 July 2026'],
    short: ['10 April', '5 June'],
    short3: '25 July',
    julyNdvi: 'Stubble, bales: NDVI would no longer show the rye here.',
    altPhoto: 'the field from above',
    altNdvi: 'NDVI map of the field',
    stretched: 'Image stretched across the field.',
    weak: 'lower NDVI',
    strong: 'higher NDVI',
    curve: 'Where NDVI was lower in April, it mostly was lower in June too.',
    axis: 'NDVI',
    read: (a: string, j: string) => `NDVI ${a} in April, ${j} in June`,
    noData: 'headland, no data here',
    ends: ['start of field', 'end of field'],
    curveAll: 'Mean of the seven plots',
    match: (r: string) => `The match of the two lines in the chart is r = ${r} (1 is a full match).`,
    guide: 'Place along the field, metres',
    basis: 'What is this based on?',
    body: [
      'A lower NDVI may come from a thinner stand, a lower chlorophyll content or earlier yellowing; the index does not tell these apart. The curves show the NDVI measured by the drone on one common axis, the mean of 5 m sections of the plot (All: the mean of the seven plots); in June it was lower than in April across the whole field. The colours of the map, however, have their own scale on each date (April: NDVI 0.73–0.91, June: 0.41–0.70) so that the differences within the field show, which is why the colours of the two maps cannot be compared with each other.',
      'At the 35 measuring points, within the plots, the April NDVI is related to the soil moisture of 19 May (10 cm: r = 0.64, 20 cm: r = 0.60); no relationship with the depth of the loosened layer could be shown.',
      'Differences between plots make up 30% (April) and 21% (June) of the pattern. There was one plot per tillage method, and the soil also changes across the field, so the effects of tillage and soil cannot be separated from these images.',
    ],
    credit: 'Lakitelek, April–July 2026',
  },
)

const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length
const series = (rows: number[][], plot: number | null) =>
  plot === null ? rows[0].map((_, i) => mean(rows.map((r) => r[i]))) : rows[plot]
const correlation = (a: number[], b: number[]) => {
  const [ma, mb] = [mean(a), mean(b)]
  const sum = (f: (i: number) => number) => a.reduce((s, _, i) => s + f(i), 0)
  return sum((i) => (a[i] - ma) * (b[i] - mb)) / Math.sqrt(sum((i) => (a[i] - ma) ** 2) * sum((i) => (b[i] - mb) ** 2))
}
/** each date's 0..100 back to the measured NDVI */
const toNdvi = (v: number[], [lo, hi]: readonly [number, number]) => v.map((x) => lo + (x / 100) * (hi - lo))
/** the common NDVI axis of the curves, and its labelled lines */
const AXIS = [0.4, 0.95]
const GRID_LINES = [0.5, 0.6, 0.7, 0.8, 0.9]
/** y in % of the chart height for an NDVI value, clear of the frame */
const yOf = (n: number) => 96 - ((n - AXIS[0]) / (AXIS[1] - AXIS[0])) * 92
/** curve in the strip's own coordinates: x % of the length, y from yOf */
const path = (v: number[]) =>
  v.map((n, i) => `${i ? 'L' : 'M'}${(((NDVI_FROM_M + (i + 0.5) * NDVI_STEP_M) / NDVI_LENGTH_M) * 100).toFixed(2)} ${yOf(n).toFixed(1)}`).join('')

/** Lakitelek 2026: one image of the whole field, the dates switched in place, the NDVI curves under it on the same axis (variant B1, client 2026-12-01) */
export default function LakitelekFieldStrips({ legend }: { legend?: PhotoLegendData }) {
  const locale = useLocale()
  const t = TEXT[locale]
  const [date, setDate] = useState(0)
  const [plot, setPlot] = useState<number | null>(null)
  const [wantNdvi, setWantNdvi] = useState(true)
  const [metre, setMetre] = useState(176)
  const [open, setOpen] = useState(false)
  const july = date === 2
  const ndvi = wantNdvi && !july
  const left = `${(metre / NDVI_LENGTH_M) * 100}%`
  const items = legend?.items ?? []
  const april = toNdvi(series(NDVI_APRIL, plot), NDVI_SCALE.april)
  const june = toNdvi(series(NDVI_JUNE, plot), NDVI_SCALE.june)
  const r = correlation(april, june).toFixed(2)
  const num = (n: number, d = 2) => (locale === 'en' ? n.toFixed(d) : n.toFixed(d).replace('.', ','))
  const bin = Math.floor((metre - NDVI_FROM_M) / NDVI_STEP_M)
  const has = april[bin] !== undefined
  const aVal = has ? num(april[bin]) : ''
  const jVal = has ? num(june[bin]) : ''
  const read = `${metre} m: ${has ? t.read(aVal, jVal) : t.noData}`
  const flip = metre > NDVI_LENGTH_M * 0.72
  const max = Math.floor(NDVI_LENGTH_M)
  const move = (m: number) => setMetre(Math.round(Math.max(0, Math.min(max, m))))

  const onPoint = (e: PointerEvent<HTMLDivElement>) => {
    if (e.type === 'pointermove' && e.pointerType === 'mouse' && e.buttons === 0) return
    const box = e.currentTarget.getBoundingClientRect()
    move(((e.clientX - box.left) / box.width) * NDVI_LENGTH_M)
  }
  const onKey = (e: KeyboardEvent) => {
    const to = { ArrowLeft: metre - 5, ArrowDown: metre - 5, ArrowRight: metre + 5, ArrowUp: metre + 5, Home: 0, End: max }[e.key]
    if (to === undefined) return
    e.preventDefault()
    // the arrows move the line, not the photo viewer under it
    e.stopPropagation()
    move(to)
  }
  const point = { onPointerDown: onPoint, onPointerMove: onPoint }

  return (
    <div className={styles.block}>
      <div className={`${page.header} ${styles.header}`}>
        <div className={page.headerBadge}>
          <BadgeIcon crop="rye" />
          <span>Lakitelek</span>
        </div>
        <SeasonOnly crop="rye" years={[2026]} />
        <h3 className={page.headerTitle}>{t.title}</h3>
        <p className={styles.body}>{t.lead}</p>
      </div>

      <div className={styles.controls}>
        <div className={styles.switch} role="group" aria-label={t.date}>
          {[...t.short, t.short3].map((d, i) => (
            <button key={d} type="button" aria-pressed={date === i} className={styles.switchButton} onClick={() => setDate(i)}>{d}</button>
          ))}
        </div>
        <div className={styles.switch} role="group" aria-label={t.view}>
          <button type="button" aria-pressed={!ndvi} className={styles.switchButton} onClick={() => setWantNdvi(false)}>{t.photo}</button>
          <button type="button" aria-pressed={ndvi} disabled={july} className={styles.switchButton} onClick={() => setWantNdvi(true)}>NDVI</button>
        </div>
        <div className={styles.note}>
          <p className={`${styles.scale} ${ndvi ? '' : styles.off}`} aria-hidden={!ndvi}>
            <span>{t.weak}</span>
            <span className={styles.ramp} />
            <span>{t.strong}</span>
          </p>
          <p className={`${styles.scale} ${july ? '' : styles.off}`} aria-hidden={!july}>{t.julyNdvi}</p>
        </div>
      </div>

      <div className={styles.stage}>
        <div className={styles.picker} role="group" aria-label={t.plots} style={{ gridTemplateRows: `${BORDERS.slice(1).map((b, i) => `${b - (i ? BORDERS[i] : 0)}fr`).join(' ')} ${100 - BORDERS[7]}fr` }}>
          {items.map((it, i) => (
            <button
              key={it.mark}
              type="button"
              aria-pressed={plot === i}
              aria-label={`${it.mark} ${it.text}`}
              title={it.text}
              className={`${styles.plot} ${it.tone === 'muted' ? styles.muted : ''}`}
              onClick={() => setPlot(plot === i ? null : i)}
            >
              {it.mark}
            </button>
          ))}
          <button type="button" aria-pressed={plot === null} className={`${styles.plot} ${styles.plotAll}`} onClick={() => setPlot(null)}>{t.all}</button>
        </div>

        <div className={styles.strip} {...point}>
          {DATES.map((d, i) => (
            <Image key={d} src={`${DIR}/rozs_${d}_sav.jpg`} alt={date === i && !ndvi ? `${t.dates[i]}: ${t.altPhoto}` : ''} fill sizes="(max-width: 1024px) 100vw, 1080px" className={styles.image} style={{ opacity: date === i ? 1 : 0 }} draggable={false} />
          ))}
          {DATES.slice(0, 2).map((d, i) => (
            <Image key={d} src={`${DIR}/rozs_${d}_sav_ndvi.jpg`} alt={date === i && ndvi ? `${t.dates[i]}: ${t.altNdvi}` : ''} fill sizes="(max-width: 1024px) 100vw, 1080px" className={styles.image} style={{ opacity: date === i && ndvi ? 1 : 0 }} draggable={false} />
          ))}
          {BORDERS.slice(1, 7).map((y) => (
            <span key={y} className={styles.border} style={{ top: `${y}%` }} aria-hidden="true" />
          ))}
          <span className={styles.dim} style={{ top: 0, height: plot === null ? 0 : `${BORDERS[plot]}%` }} aria-hidden="true" />
          <span className={styles.dim} style={{ bottom: 0, height: plot === null ? 0 : `${100 - BORDERS[plot + 1]}%` }} aria-hidden="true" />
          <span className={styles.guide} style={{ left }} aria-hidden="true" />
        </div>
        <p className={styles.stretched}>{t.stretched}</p>

        <div className={styles.chart}>
          <div className={styles.caption}>
            <span className={styles.curveTitle}>{t.curve}</span>
            <output className={styles.read}>{read}</output>
          </div>
          <div className={styles.caption}>
            <span className={styles.plotName}>{plot === null ? t.curveAll : `${items[plot]?.mark} ${items[plot]?.text}`}</span>
            <span className={styles.keys}>
              <span className={styles.key}><i className={styles.keyApril} aria-hidden="true" />{t.short[0]}</span>
              <span className={styles.key}><i className={styles.keyJune} aria-hidden="true" />{t.short[1]}</span>
            </span>
          </div>
          <div className={styles.curve} {...point}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {GRID_LINES.map((n) => (
                <line key={n} x1="0" x2="100" y1={yOf(n)} y2={yOf(n)} className={styles.gridLine} />
              ))}
              <path d={path(april)} className={styles.halo} />
              <path d={path(june)} className={styles.halo} />
              <path d={path(april)} className={styles.april} />
              <path d={path(june)} className={styles.june} />
            </svg>
            {GRID_LINES.filter((n) => Math.round(n * 10) % 2).map((n) => (
              <span key={n} className={styles.axisLabel} style={{ top: `${yOf(n)}%` }} aria-hidden="true">{num(n, 1)}</span>
            ))}
            <span className={styles.axisName} aria-hidden="true">{t.axis}</span>
            <span className={styles.guide} style={{ left }} aria-hidden="true" />
            {has && (
              <>
                <span className={`${styles.dot} ${styles.dotApril}`} style={{ left, top: `${yOf(april[bin])}%` }} aria-hidden="true" />
                <span className={`${styles.dot} ${styles.dotJune}`} style={{ left, top: `${yOf(june[bin])}%` }} aria-hidden="true" />
                {/* the values beside the line, between the two points; left of it near the field's end */}
                <span
                  className={`${styles.values} ${flip ? styles.valuesLeft : ''}`}
                  style={{ left, top: `${Math.max(6, Math.min(62, (yOf(april[bin]) + yOf(june[bin])) / 2 - 16))}%` }}
                  aria-hidden="true"
                >
                  <span><i className={styles.keyApril} />{aVal}</span>
                  <span><i className={styles.keyJune} />{jVal}</span>
                </span>
              </>
            )}
            <div
              role="slider"
              tabIndex={0}
              aria-label={t.guide}
              aria-valuemin={0}
              aria-valuemax={max}
              aria-valuenow={metre}
              aria-valuetext={read}
              className={styles.handle}
              style={{ left: `clamp(22px, ${left}, calc(100% - 22px))` }}
              onKeyDown={onKey}
            >
              {metre} m
            </div>
          </div>
          <div className={styles.ticks} aria-hidden="true">
            <span>{t.ends[0]}</span>
            {[100, 200, 300].map((m) => (
              <span key={m} className={styles.tick} style={{ left: `${(m / NDVI_LENGTH_M) * 100}%` }}>{m} m</span>
            ))}
            <span>{t.ends[1]}</span>
          </div>
        </div>
      </div>

      <div className={styles.basis} data-open={open || undefined}>
        <button type="button" className={styles.summary} aria-expanded={open} aria-controls="lakitelek-ndvi-basis" onClick={() => setOpen(!open)}>
          {t.basis}
          <ChevronDown size={18} aria-hidden="true" className={styles.chevron} />
        </button>
        <div id="lakitelek-ndvi-basis" className={styles.fold}>
        <div className={styles.columns}>
          {t.body.map((p, i) => (
            <p key={p} className={styles.body}>{p}{i === 0 && ` ${t.match(locale === 'en' ? r : r.replace('.', ','))}`}</p>
          ))}
        </div>
        </div>
      </div>
      <PhotoCredit>{t.credit}</PhotoCredit>
    </div>
  )
}
