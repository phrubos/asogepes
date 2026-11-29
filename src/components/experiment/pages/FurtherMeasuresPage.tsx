'use client'

import { useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { MapPin } from 'lucide-react'
import {
  lakitelekSoil2026 as laki,
  szentkiralyOnionSoil as szk,
  szentkiralyOnionSoilLife as szkLife,
  szentkiralyTomatoSoil as tom,
  type MeasureDate,
} from '@/lib/seasons'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import SeasonOnly from '../season/SeasonOnly'
import Story, { type Chapter } from '../story/Story'
import Callout from '../story/Callout'
import { PointHit, PointTipBox, usePointTip } from '../story/PointTip'
import { cap, named, namedIn, short } from '../story/dates'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import type { Locale } from '@/lib/i18n/config'
// Same page frame as the other location blocks
import styles from './SzentkirályTimelinePage.module.css'
import own from './FurtherMeasuresPage.module.css'
// the parcel buttons of the soil-life block
import pick from './LakitelekSoilLifePage.module.css'
import LakitelekRyeBoard from './LakitelekRyeBoard'

const hu = (v: number, d: number) => v.toFixed(d).replace('.', ',')
const lin = (d0: number, d1: number, r0: number, r1: number) => (v: number) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0)

/* Lakitelek numbers the chapters quote, computed from the data */
const lakiDelta = laki.bulkDensity.parcels.map((p) => Math.round((p.values[1] - p.values[0]) * 100))
const lakiUp = lakiDelta.filter((d) => d > 0).length
const lakiDown = lakiDelta.filter((d) => d < 0).length
const lakiSame = lakiDelta.filter((d) => d === 0).length
const lakiMaxDelta = Math.max(...lakiDelta.map(Math.abs))
/** the parcel that compacted most (client 2026-11-27: V., no spading machine) */
const lakiBigIdx = Math.max(0, lakiDelta.findIndex((v) => v === lakiMaxDelta))
const lakiBig = laki.bulkDensity.parcels[lakiBigIdx]
const lakiWater = laki.water.dates.map((_, j) => {
  const c = laki.water.parcels.map((p) => p[j])
  return { lo: Math.min(...c), hi: Math.max(...c) }
})
const wetIdx = lakiWater.reduce((b, w, j) => (w.lo > lakiWater[b].lo ? j : b), 0)
const wetAboveAll = lakiWater.every((w, j) => j === wetIdx || w.hi < lakiWater[wetIdx].lo)
/* Lakitelek humus: change per parcel, m/m%; under 0,05 counts as no real change */
const humDelta = laki.humus.parcels.map((p) => Math.round((p.values[1] - p.values[0]) * 1000) / 1000)
const humUp = humDelta.filter((d) => d >= 0.05).length
const humDown = humDelta.filter((d) => d <= -0.05).length
const humSame = humDelta.length - humUp - humDown
const humMax = humDelta.reduce((b, d, i) => (Math.abs(d) > Math.abs(humDelta[b]) ? i : b), 0)
const humMaxP = laki.humus.parcels[humMax]
const HUM_NAMES = {
  hu: ['mélyásógép', 'lazítás + ásógép', 'ásógép', 'lazítás + szántás + kombinátor', 'szántás + kombinátor', 'lazítás + szántás + ásógép', 'szántás + ásógép'],
  en: ['deep spading machine', 'subsoiling + spading machine', 'spading machine', 'subsoiling + ploughing + combination cultivator', 'ploughing + combination cultivator', 'subsoiling + ploughing + spading machine', 'ploughing + spading machine'],
}

/* Szentkirály onion soil life */
const lifeFb = [...szkLife.fb.control, ...szkLife.fb.spade]
const lifeCtlTop = szkLife.control[1] > szkLife.spade[1]


/* Szentkirály tomato */
const tomLooser = tom.bulkDensity.spade.every((v, i) => v < tom.bulkDensity.control[i])
const tomFb = [...tom.life.fb.control, ...tom.life.fb.spade]
const r = Math.round

const SZK_HU: Chapter[] = [
  {
    title: 'Térfogattömeg',
    body: `${cap(namedIn(szk.bulkDensity.dates[0]))} megegyeztek (${hu(szk.bulkDensity.control[0], 2)} és ${hu(szk.bulkDensity.spade[0], 2)} g/cm³). Az ásógépes talajé ${namedIn(szk.bulkDensity.dates[2]).replace(/ban$|ben$/, 'ra').replace(/ végén$/, ' végére')} ${hu(szk.bulkDensity.spade[2], 2)}-re nőtt, a kontrollé ${hu(szk.bulkDensity.control[2], 2)}-ra. Kisebb érték = lazább talaj.`,
  },
  {
    title: 'Víztelítettség',
    body: `${cap(namedIn(szk.water.date))}, 10 cm mélyen: az ásógépes talajban ${hu(szk.water.spade[0], 1)}–${hu(szk.water.spade[1], 1)} %, a kontrollban ${hu(szk.water.control[0], 1)}–${hu(szk.water.control[1], 1)} % volt a víztelítettség (mérési pontok).`,
  },
  {
    title: 'Humusz',
    body: `${cap(namedIn(szk.humus.dates[0]))} az ásógépes parcellán több volt (${hu(szk.humus.spade[0], 2)} és ${hu(szk.humus.control[0], 2)} m/m%). ${cap(namedIn(szk.humus.dates[1]))} mindkettő ${hu(szk.humus.spade[1], 2)}.`,
  },
  {
    title: 'Talajélet',
    body:
      `Élő mikrobiális szén (${szkLife.unit}). ${cap(namedIn(szkLife.dates[0]))} közel azonos volt (kontroll ${r(szkLife.control[0])}, ásógépes ${r(szkLife.spade[0])}), ` +
      `${namedIn(szkLife.dates[1])} a ${lifeCtlTop ? 'kontroll' : 'ásógépes'} részen volt több (${r(szkLife.control[1])} és ${r(szkLife.spade[1])}). ` +
      `Az ásógépes érték a tábla két feléből jön; a júliusi értékek 2 minta átlagai, az ásógépes részen nagy szórással (±${r(szkLife.julySpread)}). ` +
      `Gomba : baktérium arány ${hu(Math.min(...lifeFb), 2)}–${hu(Math.max(...lifeFb), 2)}. Kísérő adat, nem az ásógép melletti bizonyíték.`,
  },
]


const TOMATO_HU: Chapter[] = [
  {
    title: 'Térfogattömeg',
    body:
      `${cap(namedIn(tom.bulkDensity.dates[0]))} volt a legnagyobb a különbség: kombinátorozott ${hu(tom.bulkDensity.control[0], 2)}, ásógépezett ${hu(tom.bulkDensity.spade[0], 2)} g/cm³. ` +
      `${cap(namedIn(tom.bulkDensity.dates[2]))} mindkettő tömörebb (${hu(tom.bulkDensity.control[2], 2)} és ${hu(tom.bulkDensity.spade[2], 2)})` +
      (tomLooser ? `, de az ásógépezett talaj mind a ${tom.bulkDensity.dates.length} mérésnél lazább volt.` : '.') +
      ' Kisebb érték = lazább talaj.',
  },
  {
    title: 'Humusz',
    body: `${cap(namedIn(tom.humus.dates[0]))} egyforma volt (${hu(tom.humus.control[0], 2)} és ${hu(tom.humus.spade[0], 2)} m/m%). ${cap(namedIn(tom.humus.dates[1]))} az ásógépezett parcellán ${hu(tom.humus.spade[1], 2)}, a kombinátorozotton ${hu(tom.humus.control[1], 2)}.`,
  },
  // Hajtáshossz lives in its own block, "Hajtáshossz és gyökérszövet-sűrűség" (SzentkiralyTomatoGrowthPage)
  {
    title: 'Talajélet',
    body:
      `Élő mikrobiális szén (${tom.life.unit}). ${cap(namedIn(tom.life.dates[0]))} a kombinátorozott parcellán volt több (${r(tom.life.control[0])} és ${r(tom.life.spade[0])}), ` +
      `${namedIn(tom.life.dates[1])} az ásógépesen (${r(tom.life.spade[1])} és ${r(tom.life.control[1])}); az augusztusi értékek 2 minta átlagai. ` +
      `Gomba : baktérium arány ${hu(Math.min(...tomFb), 2)}–${hu(Math.max(...tomFb), 2)}. Kísérő adat.`,
  },
]

const LAKI_HU: Chapter[] = [
  {
    title: 'Térfogattömeg',
    body:
      `${cap(named(laki.bulkDensity.dates[0]))} → ${named(laki.bulkDensity.dates[1])}: nincs nagy jelentőségű változás (${lakiUp} parcellán nőtt, ${lakiDown} parcellán csökkent, ${lakiSame} parcellán nem változott). ` +
      `A legnagyobb tömörödést (+${hu(lakiMaxDelta / 100, 2)} g/cm³) a ${lakiBig.num} parcellán mértük, amelyen nem járt ásógép (${HUM_NAMES.hu[lakiBigIdx]}): ez a legkonzervatívabb. ` +
      'Itt októberben volt a művelés, így az első mérésig 6 hónap telt el.',
  },
  {
    title: 'Víztelítettség',
    body:
      `10 cm mélyen, a ${laki.water.parcels.length} parcella átlagai: ${laki.water.dates.map((d, j) => `${named(d)} ${hu(lakiWater[j].lo, 1)}–${hu(lakiWater[j].hi, 1)} %`).join(', ')}.` +
      (wetAboveAll ? ` ${cap(namedIn(laki.water.dates[wetIdx]))} mind a ${laki.water.parcels.length} parcellán nedvesebb volt, mint a másik két mérésnél.` : ''),
  },
  // Hajtás és gyökér: the rye board under the steps (LakitelekRyeBoard: the seven bundles with the measured lengths)
  {
    title: 'Humusz',
    body:
      `Minden parcelláról egyetlen mintát vettünk: a parcella átlója mentén szedett talajt kevertük össze. Egy mintából nem lehet pontos különbséget mondani, csak azt, merre mozdult az érték. ${cap(named(laki.humus.dates[0]))} → ${named(laki.humus.dates[1])}: ` +
      `${humUp} parcellán nőtt, ${humDown} parcellán csökkent, ${humSame} parcellán alig változott (±0,05 m/m%-on belül). ` +
      `A legnagyobb változás a ${humMaxP.num} parcellán (${HUM_NAMES.hu[humMax]}): ${hu(humMaxP.values[0], 3)} → ${hu(humMaxP.values[1], 3)} m/m%.`,
  },
]


/* English chapters: the same figures, decimal point, terms as in docs/forditas/szojegyzek.md */
const en2 = (v: number, d: number) => v.toFixed(d)
const nIn = (d: MeasureDate) => namedIn(d, 'en')
const nm = (d: MeasureDate) => named(d, 'en')

const SZK_EN: Chapter[] = [
  {
    title: 'Bulk density',
    body: `${cap(nIn(szk.bulkDensity.dates[0]))} the two were the same (${en2(szk.bulkDensity.control[0], 2)} and ${en2(szk.bulkDensity.spade[0], 2)} g/cm³). ${cap(nIn(szk.bulkDensity.dates[2]))} the control soil was ${en2(szk.bulkDensity.control[2], 2)} and the spaded soil ${en2(szk.bulkDensity.spade[2], 2)} g/cm³. Lower = looser soil.`,
  },
  {
    title: 'Water content',
    body: `${cap(nIn(szk.water.date))}, at 10 cm: the volumetric water content was ${en2(szk.water.spade[0], 1)}–${en2(szk.water.spade[1], 1)}% in the spaded soil and ${en2(szk.water.control[0], 1)}–${en2(szk.water.control[1], 1)}% in the control (measuring points).`,
  },
  {
    title: 'Organic matter',
    body: `${cap(nIn(szk.humus.dates[0]))} the spaded plot had more (${en2(szk.humus.spade[0], 2)} and ${en2(szk.humus.control[0], 2)}% m/m). ${cap(nIn(szk.humus.dates[1]))} both were ${en2(szk.humus.spade[1], 2)}.`,
  },
  {
    title: 'Soil life',
    body:
      `Microbial biomass carbon (${szkLife.unit}). ${cap(nIn(szkLife.dates[0]))} the two were close (control ${r(szkLife.control[0])}, spaded ${r(szkLife.spade[0])}); ` +
      `${nIn(szkLife.dates[1])} the ${lifeCtlTop ? 'control' : 'spaded'} part had more (${r(szkLife.control[1])} and ${r(szkLife.spade[1])}). ` +
      `The spaded value comes from both halves of the field; the July values are means of 2 samples, with a large spread on the spaded part (±${r(szkLife.julySpread)}). ` +
      `Fungal-to-bacterial ratio ${en2(Math.min(...lifeFb), 2)}–${en2(Math.max(...lifeFb), 2)}. Supporting data, not evidence for the spading machine.`,
  },
]

const TOMATO_EN: Chapter[] = [
  {
    title: 'Bulk density',
    body:
      `${cap(nIn(tom.bulkDensity.dates[0]))} the difference was largest: combination cultivator ${en2(tom.bulkDensity.control[0], 2)}, spading machine ${en2(tom.bulkDensity.spade[0], 2)} g/cm³. ` +
      `${cap(nIn(tom.bulkDensity.dates[2]))} both were denser (${en2(tom.bulkDensity.control[2], 2)} and ${en2(tom.bulkDensity.spade[2], 2)})` +
      (tomLooser ? `, but the spaded soil was looser at all ${tom.bulkDensity.dates.length} measurements.` : '.') +
      ' Lower = looser soil.',
  },
  {
    title: 'Organic matter',
    body: `${cap(nIn(tom.humus.dates[0]))} it was the same (${en2(tom.humus.control[0], 2)} and ${en2(tom.humus.spade[0], 2)}% m/m). ${cap(nIn(tom.humus.dates[1]))} it was ${en2(tom.humus.spade[1], 2)} on the spaded plot and ${en2(tom.humus.control[1], 2)} on the combination-cultivated one.`,
  },
  {
    title: 'Soil life',
    body:
      `Microbial biomass carbon (${tom.life.unit}). ${cap(nIn(tom.life.dates[0]))} the combination-cultivated plot had more (${r(tom.life.control[0])} and ${r(tom.life.spade[0])}), ` +
      `${nIn(tom.life.dates[1])} the spaded one (${r(tom.life.spade[1])} and ${r(tom.life.control[1])}); the August values are means of 2 samples. ` +
      `Fungal-to-bacterial ratio ${en2(Math.min(...tomFb), 2)}–${en2(Math.max(...tomFb), 2)}. Supporting data.`,
  },
]

const LAKI_EN: Chapter[] = [
  {
    title: 'Bulk density',
    body:
      `${cap(nm(laki.bulkDensity.dates[0]))} → ${nm(laki.bulkDensity.dates[1])}: no change of real significance (it rose on ${lakiUp} plots, fell on ${lakiDown} and stayed the same on ${lakiSame}). ` +
      `The largest compaction (+${en2(lakiMaxDelta / 100, 2)} g/cm³) was on plot ${lakiBig.num.replace('.', '')}, where no spading machine went (${HUM_NAMES.en[lakiBigIdx]}): the most conservative method. ` +
      'It was tilled in October, so 6 months passed until the first measurement.',
  },
  {
    title: 'Water content',
    body:
      `At 10 cm, means of the ${laki.water.parcels.length} plots: ${laki.water.dates.map((d, j) => `${nm(d)} ${en2(lakiWater[j].lo, 1)}–${en2(lakiWater[j].hi, 1)}%`).join(', ')}.` +
      (wetAboveAll ? ` ${cap(nIn(laki.water.dates[wetIdx]))} all ${laki.water.parcels.length} plots were wetter than at the other two measurements.` : ''),
  },
  {
    title: 'Organic matter',
    body:
      `Each plot gave a single sample: soil collected along the plot's diagonal, mixed together. One sample cannot prove an exact difference, only which way the value moved. ${cap(nm(laki.humus.dates[0]))} → ${nm(laki.humus.dates[1])}: ` +
      `it rose on ${humUp} plots, fell on ${humDown} and hardly changed on ${humSame} (within ±0.05% m/m). ` +
      `The largest change was on plot ${humMaxP.num.replace('.', '')} (${HUM_NAMES.en[humMax]}): ${en2(humMaxP.values[0], 3)} → ${en2(humMaxP.values[1], 3)}% m/m.`,
  },
]

const CHAPTERS: Record<Locale, { szk: Chapter[]; tomato: Chapter[]; laki: Chapter[] }> = {
  hu: { szk: SZK_HU, tomato: TOMATO_HU, laki: LAKI_HU },
  en: { szk: SZK_EN, tomato: TOMATO_EN, laki: LAKI_EN },
}

/** "További paraméterek" (was "További mérések"): the 2026 measurements beside the main ones, told in steps; one per field (ticket 033: each Szentkirály chapter has its own, no onion / tomato switch) */
export default function FurtherMeasuresPage({ site }: { site: 'onion' | 'tomato' | 'lakitelek' }) {
  const phone = useMediaQuery('(max-width: 1024px)') === true
  const locale = useLocale()
  const en = locale === 'en'
  const fmt = (v: number, d: number) => (en ? v.toFixed(d) : hu(v, d))
  const pct = (s: string) => (en ? `${s}%` : `${s} %`)
  const when = (d: MeasureDate) => short(d, locale)
  const ch = CHAPTERS[locale]
  const K = en ? 'C' : 'K'
  const A = en ? 'S' : 'Á'
  const [step, setStep] = useState(1)
  /** water content: the parcel whose dots are named (mouse over a dot, or the buttons under the chart) */
  const [hl, setHl] = useState<number | null>(null)
  /** value tooltips on the points that carry no label */
  const { tip, setTip, bind } = usePointTip()
  const onStep = (s: number) => {
    setHl(null)
    setTip(null)
    setStep(s)
  }
  const isSzk = site === 'onion'
  const isTom = site === 'tomato'
  const isLaki = site === 'lakitelek'
  const ctlName = en ? (isTom ? 'Combination cultivator' : 'Control') : isTom ? 'Kombinátorozott' : 'Kontroll'
  const spadeName = en ? 'Spaded' : 'Ásógépes'
  /** hit area + tooltip for a point without a value label */
  const hit = (x: number, yy: number, v: number, digits: number, control: boolean, dt: MeasureDate) => (
    <PointHit x={x} y={yy} fs={FS} {...bind({ x, y: yy, main: fmt(v, digits), sub: `${control ? ctlName : spadeName} · ${en ? when(dt) : when(dt).toLowerCase()}`, grey: control }, true)} />
  )
  const chapters = isLaki ? ch.laki : isTom ? ch.tomato : ch.szk

  const W = phone ? 430 : 680
  const FS = phone ? 17 : 15
  const H = phone ? 380 : 400
  const box = { fs: FS, w: W, h: H }
  const X0 = phone ? 54 : 70
  const yTop = FS * 1.6
  const yBot = H - FS * 3

  const grid = (ticks: number[], y: (v: number) => number, d: number) =>
    ticks.map((v) => (
      <g key={v}>
        <line x1={X0 - 8} x2={W - 4} y1={y(v)} y2={y(v)} className={own.grid} />
        <text x={X0 - 14} y={y(v) + 4} fontSize={FS - 1} textAnchor="end" className={own.axis}>{fmt(v, d)}</text>
      </g>
    ))
  const xTick = (x: number, label: string, gold = false) => (
    <text key={label + x} x={x} y={H - FS * 1.2} fontSize={FS - 1} textAnchor="middle" className={`${own.tick} ${gold ? own.tickGold : ''}`}>
      {label}
    </text>
  )

  let chart: ReactNode = null
  /** an HTML table instead of the drawing (Lakitelek bulk density and organic matter) */
  let table: ReactNode = null
  let callouts: ReactNode = null
  let title = ''
  let unit = ''

  /** Kontroll and ásógép over the dates: lines, end labels, a bracket on the last gap and a callout */
  const pairChart = (
    d: { dates: MeasureDate[]; control: number[]; spade: number[] },
    domain: [number, number],
    ticks: number[],
    digits: number,
    callout: { main: string; sub: string },
    /** the lines end high (every Szentkirály chart): the callout goes under them, not over the end labels */
    low = true,
  ) => {
    const y = lin(domain[0], domain[1], yBot, yTop + FS)
    const last = d.dates.length - 1
    const xs = d.dates.map((_, i) => lin(0, last, X0 + 30, W - (phone ? 110 : 150))(i))
    const lines = [
      { k: K, v: d.control, other: d.spade, cls: own.control, ctl: true },
      { k: A, v: d.spade, other: d.control, cls: own.spadeLine, ctl: false },
    ]
    const bx = W - 18
    const yc = y(d.control[last])
    const ys = y(d.spade[last])
    chart = (
      <>
        {grid(ticks, y, ticks.some((t) => !Number.isInteger(t)) ? 1 : 0)}
        {lines.map((l, li) => {
          // The higher end label goes above its point, the lower one below
          const up = l.v[last] === l.other[last] ? li === 0 : l.v[last] > l.other[last]
          return (
            <g key={l.k} className={l.cls}>
              <polyline points={l.v.map((v, i) => `${xs[i]},${y(v)}`).join(' ')} pathLength={1} className={own.line} style={{ animationDelay: `${li * 200}ms` }} />
              {l.v.map((v, i) => <circle key={i} cx={xs[i]} cy={y(v)} r={FS * 0.4} className={own.mark} />)}
              {/* the last point has its value written beside it; the others get a tooltip */}
              {l.v.map((v, i) => i < last && <g key={`h${i}`}>{hit(xs[i], y(v), v, digits, l.ctl, d.dates[i])}</g>)}
              <text x={xs[last] + FS} y={y(l.v[last]) + (up ? -FS * 0.2 : FS * 0.9)} fontSize={FS} className={own.endLabel}>
                {l.k} {fmt(l.v[last], digits)}
              </text>
            </g>
          )
        })}
        <path d={`M${bx - 8},${yc} H${bx} V${ys} H${bx - 8}`} className={own.bracket} />
        {d.dates.map((dt, i) => xTick(xs[i], when(dt), i === last))}
      </>
    )
    const labelY = low ? yBot - FS * (phone ? 1.8 : 4) : FS * 2.2
    callouts = <Callout {...box} x={bx} y={(yc + ys) / 2} side="left" dy={labelY - (yc + ys) / 2} main={callout.main} sub={callout.sub} delay={1100} />
  }

  if (isSzk && step === 1) {
    const d = szk.bulkDensity
    title = en ? 'Bulk density' : 'Térfogattömeg'
    unit = en ? 'g/cm³ · lower = looser soil' : 'g/cm³ · kisebb érték = lazább talaj'
    pairChart(d, [1.2, 1.5], [1.2, 1.3, 1.4, 1.5], 2, {
      main: `${fmt(d.control[2], 2)} / ${fmt(d.spade[2], 2)}`,
      sub: en ? `${when(d.dates[2])}: the control is denser` : `${when(d.dates[2]).toLowerCase()}: a kontroll tömörebb`,
    })
  }

  if (isTom && step === 1) {
    const d = tom.bulkDensity
    title = en ? 'Bulk density' : 'Térfogattömeg'
    unit = en ? 'g/cm³ · lower = looser soil' : 'g/cm³ · kisebb érték = lazább talaj'
    pairChart(d, [1.1, 1.6], [1.1, 1.2, 1.3, 1.4, 1.5, 1.6], 2, {
      main: `${fmt(d.control[2], 2)} / ${fmt(d.spade[2], 2)}`,
      sub: en ? `${when(d.dates[2])}: the combination-cultivated soil is denser` : `${when(d.dates[2]).toLowerCase()}: a kombinátorozott tömörebb`,
    })
  }

  if (isTom && step === 2) {
    const d = tom.humus
    title = en ? 'Organic matter' : 'Humusz'
    unit = `${en ? '% m/m' : 'm/m%'} · ${when(d.dates[0])} → ${when(d.dates[1])}`
    pairChart(d, [1.5, 2.0], [1.5, 1.6, 1.7, 1.8, 1.9, 2.0], 2, {
      main: `${fmt(d.control[1], 2)} / ${fmt(d.spade[1], 2)}`,
      sub: en ? `${when(d.dates[1])}: more on the spaded plot` : `${when(d.dates[1]).toLowerCase()}: az ásógépesen több`,
    })
  }

  if (isTom && step === 3) {
    const d = tom.life
    title = en ? 'Soil life' : 'Talajélet'
    unit = `${d.unit} · ${when(d.dates[0])} → ${when(d.dates[1])}`
    pairChart(d, [300, 650], [300, 400, 500, 600], 0, {
      main: `${r(d.control[1])} / ${r(d.spade[1])}`,
      sub: en ? `${when(d.dates[1])}: 2 samples` : `${when(d.dates[1]).toLowerCase()}: 2 minta`,
    })
  }

  if (isSzk && step === 2) {
    const d = szk.water
    title = en ? 'Water content' : 'Víztelítettség'
    unit = `${when(d.date)} · 10 cm · ${en ? '% v/v' : 'V/V%'}`
    const y = lin(0, 50, yBot, yTop + FS)
    const cw = phone ? 80 : 100
    const cols = [
      { name: en ? 'CONTROL' : 'KONTROLL', r: d.control, x: X0 + (phone ? 50 : 90), cls: own.control },
      { name: en ? 'SPADING M.' : 'ÁSÓGÉP', r: d.spade, x: X0 + (phone ? 190 : 290), cls: own.spadeLine },
    ]
    chart = (
      <>
        {grid([0, 10, 20, 30, 40, 50], y, 0)}
        {cols.map((c, i) => (
          <g key={c.name} className={c.cls}>
            <rect x={c.x} y={y(c.r[0])} width={cw} height={y(0) - y(c.r[0])} rx={6} className={own.colSolid} style={{ animationDelay: `${i * 200}ms` }} />
            <rect x={c.x} y={y(c.r[1])} width={cw} height={y(c.r[0]) - y(c.r[1])} rx={6} className={own.colBand} style={{ animationDelay: `${600 + i * 200}ms` }} />
            {i === 0 && (
              <text x={c.x + cw / 2} y={y(c.r[1]) - 10} fontSize={FS} textAnchor="middle" className={`${own.endLabel} ${own.fadeIn}`} style={{ animationDelay: '700ms' }}>
                {fmt(c.r[0], 1)}–{fmt(c.r[1], 1)}
              </text>
            )}
            {xTick(c.x + cw / 2, c.name, i === 1)}
          </g>
        ))}
      </>
    )
    callouts = <Callout {...box} x={cols[1].x + cw} y={y(d.spade[1])} side="right" dy={FS * 2} main={pct(`${fmt(d.spade[0], 1)}–${fmt(d.spade[1], 1)}`)} sub={`${en ? 'control' : 'kontroll'}: ${pct(`${fmt(d.control[0], 1)}–${fmt(d.control[1], 1)}`)}`} delay={1000} />
  }

  if (isSzk && step === 3) {
    const d = szk.humus
    title = en ? 'Organic matter' : 'Humusz'
    unit = `${en ? '% m/m' : 'm/m%'} · ${when(d.dates[0])} → ${when(d.dates[1])}`
    const y = lin(2.5, 2.8, yBot, yTop + FS)
    const xa = X0 + (phone ? 60 : 110)
    const xb = W - (phone ? 120 : 220)
    const lines = [
      { k: K, v: d.control, cls: own.control, ctl: true },
      { k: A, v: d.spade, cls: own.spadeLine, ctl: false },
    ]
    chart = (
      <>
        {grid([2.5, 2.6, 2.7, 2.8], y, 1)}
        {lines.map((l, li) => (
          <g key={l.k} className={l.cls}>
            <line x1={xa} y1={y(l.v[0])} x2={xb} y2={y(l.v[1])} pathLength={1} className={own.line} style={{ animationDelay: `${li * 200}ms` }} />
            <circle cx={xa} cy={y(l.v[0])} r={FS * 0.4} className={own.mark} />
            <circle cx={xb} cy={y(l.v[1])} r={FS * 0.4} className={own.mark} />
            {/* the end points share the callout's "=": each gets its own value as a tooltip */}
            {hit(xb, y(l.v[1]), l.v[1], 2, l.ctl, d.dates[1])}
            <text x={xa + FS * 0.8} y={y(l.v[0]) - FS * 0.7} fontSize={FS} className={own.endLabel}>
              {l.k} {fmt(l.v[0], 2)}
            </text>
          </g>
        ))}
        {xTick(xa, when(d.dates[0]))}
        {xTick(xb, when(d.dates[1]), true)}
      </>
    )
    callouts = <Callout {...box} x={xb} y={y(d.spade[1])} side="right" dy={-FS * 3} main={`${fmt(d.control[1], 2)} = ${fmt(d.spade[1], 2)}`} sub={en ? `${when(d.dates[1])}: the same` : `${when(d.dates[1]).toLowerCase()}: egyforma`} delay={900} />
  }

  type Parcel = { num: string; role: 'deep' | 'spade' | 'other'; values: number[] }
  type Change = 'good' | 'bad' | 'flat'
  /**
   * Two dates per parcel as a table, the change said in a word (client 2026-11-27, mockup A:
   * https://claude.ai/artifact/3aStXtVBnPkCott9b7iSkK); replaced the arrow "dumbbell" chart.
   */
  const changeTable = (
    parcels: Parcel[],
    dates: MeasureDate[],
    digits: number,
    judge: (i: number) => { kind: Change; word: string; delta?: string },
    highlight: number,
  ) => (
    <div className={own.tableWrap}>
      <table className={own.changeTable}>
        <thead>
          <tr>
            <th scope="col">{en ? 'Plot' : 'Parcella'}</th>
            <th scope="col" className={own.cTreat}>{en ? 'Treatment' : 'Kezelés'}</th>
            <th scope="col" className={own.cBoth}>{`${when(dates[0])} → ${when(dates[1])}`}</th>
            <th scope="col" className={`${own.num} ${own.cDate}`}>{when(dates[0])}</th>
            <th scope="col" className={`${own.num} ${own.cDate}`}>{when(dates[1])}</th>
            <th scope="col">{en ? 'Change' : 'Változás'}</th>
          </tr>
        </thead>
        <tbody>
          {parcels.map((p, i) => {
            const j = judge(i)
            return (
              <tr key={p.num} className={i === highlight ? own.rowHl : ''}>
                <th scope="row" className={`${own.pNum} ${p.role === 'other' ? own.pOther : ''}`}>{en ? p.num.replace('.', '') : p.num}</th>
                <td className={`${own.cTreat} ${own.treat}`}>{HUM_NAMES[locale][i]}</td>
                <td className={own.cBoth}>
                  <span className={own.num}>{fmt(p.values[0], digits)} → {fmt(p.values[1], digits)}</span>
                  <span className={own.treat}>{HUM_NAMES[locale][i]}</span>
                </td>
                <td className={`${own.num} ${own.cDate}`}>{fmt(p.values[0], digits)}</td>
                <td className={`${own.num} ${own.cDate}`}>{fmt(p.values[1], digits)}</td>
                <td>
                  <span className={`${own.chip} ${own[j.kind]}`}>
                    {j.word}
                    {j.delta && <span className={own.num}>{j.delta}</span>}
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
  /** signed difference, "+0,07" / "−0,02" */
  const signed = (v: number, d: number) => `${v > 0 ? '+' : '−'}${fmt(Math.abs(v), d)}`

  if (isSzk && step === 4) {
    // kontroll vs ásógép like the tomato (client 2026-11-27: MK-1/MK-2 are the two halves of the spaded field)
    const d = szkLife
    title = en ? 'Soil life' : 'Talajélet'
    unit = `${d.unit} · ${when(d.dates[0])} → ${when(d.dates[1])}`
    pairChart(d, [500, 750], [500, 550, 600, 650, 700, 750], 0, {
      main: `${r(d.control[1])} / ${r(d.spade[1])}`,
      sub: en ? `${when(d.dates[1])}: 2 samples` : `${when(d.dates[1]).toLowerCase()}: 2 minta`,
    })
  }

  if (isLaki && step === 3) {
    const d = laki.humus
    title = en ? 'Organic matter per plot' : 'Humusz parcellánként'
    unit = en ? '% m/m · more organic matter is better' : 'm/m% · a több humusz a jobb'
    // under ±0,05 m/m% counts as no real change, as in the chapter text
    table = changeTable(d.parcels, d.dates, 3, (i) => {
      const v = humDelta[i]
      if (Math.abs(v) < 0.05) return { kind: 'flat', word: en ? 'hardly changed' : 'alig változott' }
      return v > 0
        ? { kind: 'good', word: en ? 'rose' : 'nőtt', delta: signed(v, 2) }
        : { kind: 'bad', word: en ? 'fell' : 'csökkent', delta: signed(v, 2) }
    }, humMax)
  }

  if (isLaki && step === 1) {
    const d = laki.bulkDensity
    title = en ? 'Bulk density per plot' : 'Térfogattömeg parcellánként'
    unit = en ? 'g/cm³ · lower = looser soil' : 'g/cm³ · kisebb érték = lazább talaj'
    table = changeTable(d.parcels, d.dates, 2, (i) => {
      const v = lakiDelta[i] / 100
      if (v === 0) return { kind: 'flat', word: en ? 'no change' : 'nem változott' }
      return v > 0
        ? { kind: 'bad', word: en ? 'denser' : 'tömörebb', delta: signed(v, 2) }
        : { kind: 'good', word: en ? 'looser' : 'lazább', delta: signed(v, 2) }
    }, lakiBigIdx)
  }

  if (isLaki && step === 2) {
    const d = laki.water
    title = en ? 'Water content' : 'Víztelítettség'
    unit = en ? '10 cm · plot means · % v/v' : '10 cm · a parcellák átlagai · V/V%'
    const y = lin(0, 20, yBot, yTop + FS)
    const step3 = (W - X0 - (phone ? 30 : 160)) / d.dates.length
    const xs = d.dates.map((_, j) => X0 + step3 * (j + 0.5))
    const cw = phone ? 56 : 80
    chart = (
      <>
        {grid([0, 5, 10, 15, 20], y, 0)}
        {d.dates.map((dt, j) => {
          const w = lakiWater[j]
          const on = j === wetIdx
          return (
            <g key={j} className={on ? own.spadeLine : own.control}>
              <rect x={xs[j] - cw / 2} y={y(w.hi)} width={cw} height={y(w.lo) - y(w.hi)} rx={6} className={own.colBand} style={{ animationDelay: `${j * 150}ms` }} />
              {d.parcels.map((p, i) => (
                <circle
                  key={i}
                  cx={xs[j] + (i - 3) * (cw / 9)}
                  cy={y(p[j])}
                  r={FS * (hl === i ? 0.45 : 0.3)}
                  className={`${own.mark} ${own.fadeIn} ${own.waterDot}`}
                  // fill/stroke opacity: the fade-in animation holds `opacity` at 1
                  style={{ animationDelay: `${300 + j * 150 + i * 30}ms`, fillOpacity: hl === null || hl === i ? 1 : 0.25, strokeOpacity: hl === null || hl === i ? 1 : 0.25 }}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setHl(i)}
                  onPointerLeave={(e) => e.pointerType === 'mouse' && setHl(null)}
                />
              ))}
              <text x={xs[j]} y={y(w.hi) - 10} fontSize={FS} textAnchor="middle" className={`${own.endLabel} ${own.fadeIn}`} style={{ animationDelay: `${600 + j * 150}ms`, fillOpacity: hl === null ? 1 : 0 }}>
                {fmt(w.lo, 1)}–{fmt(w.hi, 1)}
              </text>
              {hl !== null && (
                <text x={xs[j] + cw / 2 + 8} y={y(d.parcels[hl][j]) + 5} fontSize={FS} className={own.dotName}>
                  {laki.bulkDensity.parcels[hl].num.replace('.', '')} · {pct(fmt(d.parcels[hl][j], 1))}
                </text>
              )}
              {xTick(xs[j], when(dt), on)}
            </g>
          )
        })}
      </>
    )
    callouts = hl !== null ? null : (
      <Callout
        {...box}
        x={xs[wetIdx] - cw / 2}
        y={y(lakiWater[wetIdx].hi)}
        side="left"
        dy={FS * 1.5}
        main={pct(`${fmt(lakiWater[wetIdx].lo, 1)}–${fmt(lakiWater[wetIdx].hi, 1)}`)}
        sub={wetAboveAll ? (en ? 'all 7 plots wetter' : 'mind a 7 parcella nedvesebb') : en ? 'range of the 7 plots' : 'a 7 parcella tartománya'}
        delay={1000}
      />
    )
  }

  // K / Á on the end labels, written out (2026-11-27 review); not on the onion water chart, its columns say KONTROLL / ÁSÓGÉP
  const key = isLaki || (isSzk && step === 2) ? '' : en
    ? `C = ${isTom ? 'combination-cultivated' : 'control'}, S = spaded`
    : `K = ${isTom ? 'kombinátorozott' : 'kontroll'}, Á = ásógépezett`
  if (key) unit = unit ? `${unit} · ${key}` : key

  // water content: one button per parcel names its three dots (tap and keyboard; the dots are too small to tap)
  // Lakitelek: the parcel buttons belong to the water chart (step 2); on the table steps the same row stays
  // as an invisible placeholder, so the block keeps one height from step to step (client 2026-11-27)
  const waterStep = isLaki && step === 2
  const footer = isLaki ? (
    <div
      className={`${pick.picker} ${waterStep ? '' : own.ghost}`}
      role={waterStep ? 'group' : undefined}
      aria-label={waterStep ? (en ? 'Show a plot' : 'Parcella megmutatása') : undefined}
      aria-hidden={waterStep ? undefined : true}
    >
      <span className={pick.pickerLabel}>{en ? 'Plot' : 'Parcella'}</span>
      {laki.bulkDensity.parcels.map((p, i) => (
        <button
          key={p.num}
          type="button"
          className={`${pick.pick} ${hl === i ? pick.pickOn : ''}`}
          aria-pressed={hl === i}
          aria-label={`${en ? `Plot ${p.num.replace('.', '')}` : `${p.num} parcella`}, ${HUM_NAMES[locale][i]}`}
          onClick={() => setHl(hl === i ? null : i)}
          tabIndex={waterStep ? undefined : -1}
        >
          {p.num.replace('.', '')}
        </button>
      ))}
      <span className={`${pick.pickName} ${own.readout}`} aria-live="polite">
        {waterStep && hl !== null && (
          <>
            <span className={own.readoutName}>{HUM_NAMES[locale][hl]}:</span>{' '}
            <span className={own.readoutName}>{laki.water.parcels[hl].map((v) => pct(fmt(v, 1))).join(' → ')}</span>
          </>
        )}
      </span>
    </div>
  ) : null

  const stage = (
    <>
      <div className={own.chartHead}>
        <span className={own.chartTitle}>{title}</span>
        <span className={own.chartUnit}>{unit}</span>
      </div>
      {table ? (
        // at least as tall as the drawings of the other steps (same W : H), so the block does not jump
        <div key={`${site}-${step}`} className={own.fadeIn} style={{ aspectRatio: `${W} / ${H}` }}>{table}</div>
      ) : (
        <svg key={`${site}-${step}`} viewBox={`0 0 ${W} ${H}`} className={own.chart} role="img" aria-label={`${title}. ${chapters[step - 1].body}`}>
          {chart}
          {callouts}
          <PointTipBox tip={tip} fs={FS} w={W} h={H} />
        </svg>
      )}
    </>
  )

  return (
    <div className={styles.timelinePage}>
      <motion.div
        className={styles.header}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className={styles.headerBadge}>
          <MapPin size={12} />
          <span>{isLaki ? 'Lakitelek' : isTom ? (en ? 'Szentkirály, tomato' : 'Szentkirály, paradicsom') : en ? 'Szentkirály, onion' : 'Szentkirály, hagyma'}</span>
        </div>
        <div className={styles.seasonRow}>
          <SeasonOnly years={[2026]} />
        </div>
        <h3 className={styles.headerTitle}>
          {en
            ? isLaki ? 'Further parameters: the soil under rye' : isTom ? 'Further parameters: the tomato field' : 'Further parameters: the soil under onion'
            : isLaki ? 'További paraméterek: a talaj a rozs alatt' : isTom ? 'További paraméterek: a paradicsomtábla' : 'További paraméterek: a talaj a hagyma alatt'}
        </h3>
      </motion.div>

      <Story
        label={en
          ? isLaki ? 'Further parameters, Lakitelek' : isTom ? 'Further parameters, Szentkirály, tomato' : 'Further parameters, Szentkirály, onion'
          : isLaki ? 'További paraméterek, Lakitelek' : isTom ? 'További paraméterek, Szentkirály, paradicsom' : 'További paraméterek, Szentkirály, hagyma'}
        chapters={chapters}
        step={step}
        onStep={onStep}
        stage={stage}
        footer={footer}
      />

      {/* Lakitelek: the measured shoot and root of May, under the soil parameters (was in Egyéb fotók; there 2026 opens with the drone pairs, like 2025) */}
      {isLaki && (
        <div className={own.rye}>
          <LakitelekRyeBoard />
        </div>
      )}
    </div>
  )
}
