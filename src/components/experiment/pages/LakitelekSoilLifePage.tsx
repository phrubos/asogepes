'use client'

import { useState, type CSSProperties } from 'react'
import { motion } from 'framer-motion'
import { MapPin } from 'lucide-react'
import { lakitelekSoilLife as SITE } from '@/lib/seasons'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import type { Locale } from '@/lib/i18n/config'
import { useResearchData } from '@/lib/i18n/useResearchData'
import { monthLower, monthName } from '@/lib/months'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import Story from '../story/Story'
import Callout from '../story/Callout'
import { PointHit, PointTipBox, usePointTip } from '../story/PointTip'
import storyStyles from '../story/Story.module.css'
// Same page frame as the other location blocks
import styles from './SzentkirályTimelinePage.module.css'
import own from './LakitelekSoilLifePage.module.css'

const site = SITE
const r0 = (v: number) => String(Math.round(v))
const hu2 = (v: number) => v.toFixed(2).replace('.', ',')
const P = site.parcels
const n = site.samples.length
const col = (j: number) => P.map((p) => p.values[j])
const avgs = site.samples.map((_, j) => col(j).reduce((a, b) => a + b, 0) / P.length)

/* Everything the chapters say, computed from the data (nothing typed in by hand); the story is the researchers' (client notes 2026-11-27) */
const avgHi = Math.max(...avgs.slice(0, n - 1))
const fell = P.filter((p) => p.values[n - 1] < p.values[n - 2]).length
const deepIndex = P.findIndex((p) => p.role === 'deep')
const deep = deepIndex >= 0 ? P[deepIndex] : null
/** April → July, % per parcel */
const dropPct = P.map((p) => Math.round((1 - p.values[n - 1] / p.values[n - 2]) * 100))
/** ploughed parcels (IV–VII): the most disturbed */
const ploughed = P.map((p, i) => (/szántás/i.test(p.name) ? i : -1)).filter((i) => i >= 0)
const calm = P.map((_, i) => i).filter((i) => !ploughed.includes(i))
const pctRange = (ix: number[]) => `${Math.min(...ix.map((i) => dropPct[i]))}–${Math.max(...ix.map((i) => dropPct[i]))}`
const biggestDrop = ploughed.reduce((b, i) => (dropPct[i] > dropPct[b] ? i : b), ploughed[0] ?? 0)
/** one colour per plot, kept apart on the dark ground (the mean is cream) */
const COLORS = ['#e8c14e', '#e0793a', '#8fc05a', '#d9534f', '#d08fc8', '#4fb39b', '#b08a5e']
const nums = (ix: number[]) => `${P[ix[0]].num.replace('.', '')}–${P[ix[ix.length - 1]].num}`
/** July: the parcels still above 300 µg C/g, and the highest of them */
const keep = P.map((p, i) => (p.values[n - 1] > 300 ? i : -1)).filter((i) => i >= 0)
const julyTop = P.reduce((b, p, i) => (p.values[n - 1] > P[b].values[n - 1] ? i : b), 0)
const keepNames = (en: boolean) => keep.map((i) => (en ? P[i].num.replace('.', '') : P[i].num)).join(en ? ' and ' : ' és a ')
/* Fungi : bacteria ratio */
const fbAvgs = site.samples.map((_, j) => P.reduce((a, p) => a + p.fb[j], 0) / P.length)
const fbFell = P.filter((p) => p.fb[n - 1] < p.fb[n - 2]).length
const fbEarly = fbAvgs.slice(0, n - 1)
const lowerDate = (j: number, locale: Locale = 'hu') => monthLower(site.samples[j].date, locale)
const en2 = (v: number) => v.toFixed(2)

const CHAPTERS_HU = [
  {
    title: 'A második év végére a szén értéke nagyot csökkent',
    body:
      `Az első három mérés átlaga ${r0(Math.min(...avgs.slice(0, n - 1)))}–${r0(avgHi)} ${site.unit} volt, a 4. mérésen (${lowerDate(n - 1)}) ${r0(avgs[n - 1])}: ` +
      `${fell === P.length ? `mind a ${P.length}` : fell} parcellán kevesebb, mint áprilisban. Ez az aszályos évnek köszönhető.`,
  },
  {
    title: 'A legbolygatottabb parcellákon csökkent a legjobban',
    body:
      `Áprilistól júliusig a szántott ${nums(ploughed)} parcellán ${pctRange(ploughed)} %-kal csökkent az élő szén, a többin ${pctRange(calm)} %-kal.`,
  },
  {
    title: deep ? `A mélyásógépes ${deep.num} a legoxidatívabb` : 'A mélyásógép',
    body:
      'Itt jutottak a mikroorganizmusok a legtöbb levegőhöz, oxigénhez. Az I. parcella értékei 2026-ban kiugróan alacsonyak voltak.',
  },
  {
    title: `A ${keepNames(false)} 300 fölött maradt`,
    body:
      `A második évben csak a ${keepNames(false)} parcella értékei maradtak 300 ${site.unit} fölött. Ezek a legkevésbé bolygatott talajú parcellák. ` +
      'Itt nem alkalmaztunk markáns pórusnövelő művelési lépéseket (szántás, mélyásógép, kombinátorozás). Így kevesebb a pórustérfogat, konszolidáltabb a közeg: ' +
      'az élő biomassza némileg konzerválódhat. A változás trendje ezen a 2 parcellán is a csökkenés, csak kisebb mértékben.',
  },
  {
    title: 'Gomba és baktérium',
    body:
      // text A, accepted by the user 2026-11-28
      `A szám azt mutatja, mennyi gombaszén jut egy egység baktériumszénre. 2025 májusától 2026 áprilisáig a ${P.length} parcella átlaga ` +
      `${hu2(Math.min(...fbEarly))} és ${hu2(Math.max(...fbEarly))} között mozgott, júliusra ${hu2(fbAvgs[n - 1])}-re esett, és ` +
      `${fbFell === P.length ? `mind a ${P.length}` : fbFell} parcellán kisebb lett, mint áprilisban. ` +
      'A gombák a bolygatást és a kiszáradást rosszabbul viselik, mint a baktériumok, ezért a magasabb gomba arány a stabilabb talajra jellemző.',
  },
  {
    title: 'Kövesd a parcellákat',
    body: `Válassz parcellákat a diagram alatt, és végigkövetheted a ${n} mérés eredményét.`,
  },
]

/** Lakitelek, soil life on one timeline across the seasons, told in steps */

const CHAPTERS_EN = [
  {
    title: 'By the end of the second year the carbon value had fallen sharply',
    body:
      `The first three measurements averaged ${r0(Math.min(...avgs.slice(0, n - 1)))}–${r0(avgHi)} ${site.unit}, in ${lowerDate(n - 1, 'en')} ${r0(avgs[n - 1])}: ` +
      `${fell === P.length ? `all ${P.length}` : fell} plots had less than in April. This is down to the drought year.`,
  },
  {
    title: 'It fell most on the most disturbed plots',
    body:
      `From April to July, living carbon fell by ${pctRange(ploughed)}% on the ploughed plots ${nums(ploughed).replace(/\./g, '')} and by ${pctRange(calm)}% on the others.`,
  },
  {
    title: deep ? `Deep-spaded plot ${deep.num.replace('.', '')} is the most oxidative` : 'The deep spading machine',
    body:
      'Here the microorganisms got the most air and oxygen. In 2026 the values of plot I were strikingly low.',
  },
  {
    title: `Plots ${keepNames(true)} stayed above 300`,
    body:
      `In the second year only plots ${keepNames(true)} stayed above 300 ${site.unit}. These are the plots with the least disturbed soil. ` +
      'We used no strong pore-enlarging tillage step here (ploughing, deep spading, combination cultivation). So there is less pore volume and the soil is more consolidated: ' +
      'the living biomass may be conserved to some extent. The trend on these 2 plots is a fall too, only a smaller one.',
  },
  {
    title: 'Fungi and bacteria',
    body:
      `The figure shows how much fungal carbon there is per unit of bacterial carbon. From May 2025 to April 2026 the mean of the ${P.length} plots ` +
      `stayed between ${en2(Math.min(...fbEarly))} and ${en2(Math.max(...fbEarly))}; by July it fell to ${en2(fbAvgs[n - 1])}, ` +
      `and ${fbFell === P.length ? `all ${P.length}` : fbFell} plots were lower than in April. ` +
      'Fungi cope worse with disturbance and drying out than bacteria, so a higher share of fungi marks a more stable soil.',
  },
  {
    title: 'Follow the plots',
    body: `Choose plots under the chart and follow the results of the ${n} measurements.`,
  },
]

/** the plots a step opens with (the reader can switch any of them on and off); the first and the last show the mean only */
const PRESET: Record<number, number[]> = { 2: ploughed, 3: deep ? [deepIndex] : [], 4: keep }
const CHAPTERS = { hu: CHAPTERS_HU, en: CHAPTERS_EN }

export default function LakitelekSoilLifePage() {
  const phone = useMediaQuery('(max-width: 1024px)') === true
  const locale = useLocale()
  const en = locale === 'en'
  const site = useResearchData(SITE)
  const ch = CHAPTERS[locale]
  const num = (p: { num: string }) => (en ? `plot ${p.num.replace('.', '')}` : `${p.num} parcella`)
  const [step, setStep] = useState(1)
  /** the plots shown */
  const [shown, setShown] = useState<number[]>([])
  const last = ch.length
  const FB = last - 1
  const fbMode = step === FB
  /** value tooltips on the parcel dots (the chosen parcel's dots carry labels, they get none) */
  const { tip, setTip, bind } = usePointTip()
  const onStep = (s: number) => {
    setShown(PRESET[s] ?? [])
    setTip(null)
    setStep(s)
  }
  const pick = (i: number) => {
    setTip(null)
    setShown((cur) => (cur.includes(i) ? cur.filter((k) => k !== i) : [...cur, i].sort((a, b) => a - b)))
  }
  const pickAll = () => {
    setTip(null)
    setShown(shown.length === P.length ? [] : P.map((_, i) => i))
  }

  // Phones get a narrower drawing so the type stays at least 12px
  const W = phone ? 430 : 680
  const FS = phone ? 17 : 15
  // month ticks: full names ("Szeptember") need a size less on the narrow phone chart
  const TFS = phone ? FS - 2 : FS - 1
  const PH = phone ? 300 : 320
  // header rows: year, crop, then the axis unit on its own line (it ran into the crop name)
  const yTop = FS * 4.7
  const yBot = yTop + PH
  const tickY = yBot + FS + 10
  const H = tickY + (FS + 3) + 8 // month, then the optional 'tarló' flag
  const X0 = phone ? 56 : 64
  const X1 = W - (phone ? 30 : 44)
  const t0 = Date.parse('2025-03-01')
  const t1 = Date.parse('2026-11-01')
  const X = (iso: string) => X0 + ((Date.parse(iso) - t0) / (t1 - t0)) * (X1 - X0)
  const Yc = (v: number) => yBot - ((v - 150) / (650 - 150)) * PH
  // 0.2 at the bottom: the mean row sits under the lowest tick (0.4), clear of it
  const Yf = (v: number) => yBot - ((v - 0.2) / (1.3 - 0.2)) * PH
  const Y = Yc
  const xs = site.samples.map((s) => X(s.iso))
  // a step of the dots sideways: two plots may share a value
  const jitter = phone ? 3 : 4
  const at = (i: number, j: number) => ({ x: xs[j] + (i - 3) * jitter, y: fbMode ? Yf(P[i].fb[j]) : Yc(P[i].values[j]) })

  // phones: callouts stay inside the plot, above the date labels (they ran into ÁPR. / JÚL.)
  const box = { fs: FS, w: W, h: phone ? yBot + 4 : H }
  const d1 = at(biggestDrop, n - 1)
  const kTop = at(julyTop, n - 1)
  // callouts sit in the empty band at the bottom of the plot (below every 2026 dot, above the month labels):
  // the band labels fill the top, the dots the middle (client screenshot 2026-11-27)
  const low = Y(phone ? 185 : 205)
  /** phones: the value alone, the chapter text says the rest (a two-line box ran into the lines) */
  const subOf = (t: string) => (phone ? undefined : t)
  const callout = [
    <Callout key="1" {...box} x={xs[n - 1]} y={Y(avgs[n - 1])} side="left" dy={low - Y(avgs[n - 1])} main={`${r0(avgs[n - 2])} → ${r0(avgs[n - 1])}`} sub={subOf(en ? 'mean, April → July' : 'átlag, ápr. → júl.')} delay={800} />,
    !shown.includes(biggestDrop) ? null : <Callout key="2" {...box} x={d1.x} y={d1.y} side="left" dy={low - d1.y} main={`−${dropPct[biggestDrop]} %`} sub={subOf(en ? `plot ${P[biggestDrop].num.replace('.', '')}, April → July` : `${num(P[biggestDrop])}, ápr. → júl.`)} delay={700} />,
    deep && shown.includes(deepIndex) ? <Callout key="3" {...box} x={at(deepIndex, n - 1).x} y={at(deepIndex, n - 1).y} side="left" dy={low - at(deepIndex, n - 1).y} main={`${r0(deep.values[n - 1])} ${site.unit}`} sub={subOf(en ? `plot ${deep.num.replace('.', '')}, deep spading, least in July` : `${num(deep)}, mélyásógép, júliusban a legkevesebb`)} delay={600} /> : null,
    !shown.includes(julyTop) ? null : <Callout key="4" {...box} x={kTop.x} y={kTop.y} side="left" dy={low - kTop.y} main={`${r0(P[julyTop].values[n - 1])} ${site.unit}`} sub={subOf(en ? `plot ${P[julyTop].num.replace('.', '')}, least disturbed` : `${num(P[julyTop])}, legkevésbé bolygatott`)} delay={700} />,
    null,
    null,
  ][step - 1]

  const bands = site.seasons.map((s, i) => {
    const a = i === 0 ? X0 - 8 : X(`${s.year}-01-01`)
    const b = i === site.seasons.length - 1 ? X1 + 8 : X(`${site.seasons[i + 1].year}-01-01`)
    return { ...s, x: a, w: b - a }
  })

  const stage = (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={own.chart}
      role="img"
      aria-label={en ? `Microbial biomass carbon at Lakitelek, ${P.length} plots, ${n} measuring days. Means: ${avgs.map(r0).join(', ')} ${site.unit}; fungal-to-bacterial ratio: ${fbAvgs.map(en2).join(', ')}.` : `Élő mikrobiális szén Lakiteleken, ${P.length} parcella, ${n} mérésnap. Átlagok: ${avgs.map(r0).join(', ')} ${site.unit}; gomba : baktérium arány: ${fbAvgs.map(hu2).join(', ')}.`}
    >
      {bands.map((b, i) => (
        <g key={b.year}>
          <rect x={b.x} y={0} width={b.w} height={yBot + 6} className={i % 2 ? own.bandAlt : own.band} />
          <text x={b.x + 10} y={FS * 1.3} fontSize={FS} className={own.bandYear}>{b.year}</text>
          <text x={b.x + 10} y={FS * 2.5} fontSize={FS - 1} className={own.bandCrop}>{b.crop}</text>
        </g>
      ))}
      {(fbMode ? [0.4, 0.6, 0.8, 1, 1.2] : [200, 300, 400, 500, 600]).map((v) => {
        const y = fbMode ? Yf(v) : Yc(v)
        return (
          <g key={v}>
            <line x1={X0 - 10} x2={W - 4} y1={y} y2={y} className={own.grid} />
            <text x={X0 - 16} y={y + 4} fontSize={FS - 1} textAnchor="end" className={own.axis}>{fbMode ? (en ? v.toFixed(1) : v.toFixed(1).replace('.', ',')) : v}</text>
          </g>
        )
      })}
      <text x={4} y={FS * 4} fontSize={FS - 1} className={own.axisUnit}>{fbMode ? (en ? 'fungi / bacteria ratio' : 'gomba / baktérium arány') : site.unit}</text>

      {/* The mean of the parcels at each date */}
      <polyline
        points={avgs.map((a, j) => `${xs[j].toFixed(1)},${Y(a).toFixed(1)}`).join(' ')}
        pathLength={1}
        className={`${own.avgLine} ${own.drawn}`}
        style={{ opacity: fbMode ? 0 : shown.length ? 0.6 : 1 }}
      />

      {/* Fungi : bacteria, the mean of the parcels at each date */}
      {fbMode && (
        <g key="fb" aria-hidden="true">
          <polyline points={fbAvgs.map((a, j) => `${xs[j].toFixed(1)},${Yf(a).toFixed(1)}`).join(' ')} pathLength={1} className={`${own.avgLine} ${own.drawn}`} />
        </g>
      )}
      <g className={storyStyles.focus} style={{ opacity: fbMode ? 0 : shown.length ? 0.6 : 1 }} aria-hidden="true">
        {avgs.map((a, j) => (
          <g key={j}>
            <circle cx={xs[j]} cy={Y(a)} r={4.5} className={own.avgDot} />
            {shown.length === 0 && (step !== 1 || j < n - 1) && <text x={j < n - 1 ? xs[j] : xs[j] + 10} y={j < n - 1 ? Y(a) - 12 : Y(a) + 5} fontSize={FS - 1} textAnchor={j < n - 1 ? 'middle' : 'start'} className={own.label}>{r0(a)}</text>}
          </g>
        ))}
      </g>

      {/* The chosen plots: a line and four dots each, in the plot's colour; a newly switched-on line draws itself */}
      {shown.map((i) => (
        <g key={`${fbMode}-${i}`} aria-hidden="true">
          <polyline
            points={P[i].values.map((_, j) => `${at(i, j).x.toFixed(1)},${at(i, j).y.toFixed(1)}`).join(' ')}
            pathLength={1}
            className={own.trace}
            style={{ stroke: COLORS[i] }}
          />
          {P[i].values.map((_, j) => (
            <circle key={j} cx={at(i, j).x} cy={at(i, j).y} r={phone ? 5 : 6} className={own.dot} style={{ fill: COLORS[i] }} />
          ))}
        </g>
      ))}

      {/* Fungi : bacteria mean: a cream marker on the line (above the parcel dots, one of them sits on it),
          the values in one row along the bottom of the plot where no dot reaches (labels above the line ran into the dots) */}
      {fbMode && (
        <g key="fb-avg" aria-hidden="true">
          {fbAvgs.map((a, j) => (
            <circle key={j} cx={xs[j]} cy={Yf(a)} r={phone ? 4.5 : 5} className={own.avgMarker} />
          ))}
          <text x={4} y={Yf(0.27)} fontSize={FS - 1} className={own.axisUnit}>{en ? 'mean' : 'átlag'}</text>
          {fbAvgs.map((a, j) => (
            <text
              key={`v${j}`}
              x={xs[j]}
              y={Yf(0.27)}
              fontSize={FS}
              textAnchor="middle"
              className={`${own.label} ${own.labelIn}`}
              style={{ animationDelay: `${200 + j * 120}ms` }}
            >
              {en ? en2(a) : hu2(a)}
            </text>
          ))}
        </g>
      )}

      {/* hit areas over the dots; a plot shown alone carries its values as text */}
      {shown.map((i) =>
        P[i].values.map((v, j) => {
          const p = P[i]
          const a = at(i, j)
          const s = site.samples[j]
          const value = fbMode ? `${en ? en2(p.fb[j]) : hu2(p.fb[j])} : 1` : `${r0(v)} ${site.unit}`
          return shown.length === 1 && !callout && !fbMode ? (
            <text key={`v-${i}-${j}`} x={a.x} y={a.y - 14} fontSize={FS} textAnchor="middle" className={`${own.label} ${own.labelIn}`} style={{ animationDelay: `${300 + j * 120}ms` }}>
              {r0(v)}
            </text>
          ) : (
            <PointHit
              key={`hit-${i}-${j}`}
              x={a.x}
              y={a.y}
              fs={FS}
              r={phone ? 8 : 9}
              {...bind({ x: a.x, y: a.y, main: value, sub: `${num(p)} · ${en ? `${monthName(s.date, locale)} ${s.iso.slice(0, 4)}` : `${s.iso.slice(0, 4)}. ${monthLower(s.date)}`}` })}
            />
          )
        }),
      )}

      <g key={step}>{callout}</g>

      {site.samples.map((s, j) => (
        <g key={s.iso}>
          <line x1={xs[j]} x2={xs[j]} y1={yBot + 2} y2={yBot + 9} className={own.tickMark} />
          <text x={xs[j]} y={tickY} fontSize={TFS} textAnchor="middle" className={own.tickDate}>{monthName(s.date, locale)}</text>
          {s.flag && (
            <text x={xs[j]} y={tickY + FS + 3} fontSize={FS - 1} textAnchor="middle" className={own.tickFlag}>{s.flag}</text>
          )}
        </g>
      ))}
      <PointTipBox tip={tip} fs={FS} w={W} h={H} />
    </svg>
  )

  const footer = (
    <>
      <div className={own.picker} role="group" aria-label={en ? 'Plots shown' : 'Megjelenített parcellák'}>
        <span className={own.pickerLabel}>{en ? 'Plots' : 'Parcellák'}</span>
        {P.map((p, i) => (
          <button
            key={p.num}
            type="button"
            className={`${own.pick} ${own.pickColor} ${shown.includes(i) ? own.pickShown : ''}`}
            style={{ '--plot': COLORS[i] } as CSSProperties}
            aria-pressed={shown.includes(i)}
            aria-label={`${p.num} ${site.parcels[i]?.name ?? p.name}`}
            title={site.parcels[i]?.name ?? p.name}
            onClick={() => pick(i)}
          >
            {p.num.replace('.', '')}
          </button>
        ))}
        <button type="button" className={`${own.pick} ${own.pickAll} ${shown.length === P.length ? own.pickOn : ''}`} aria-pressed={shown.length === P.length} onClick={pickAll}>
          {en ? 'All' : 'Mind'}
        </button>
      </div>
      <ul className={own.legend}>
        <li><span className={own.keyLine} />{en ? `mean of the ${P.length} plots` : `a ${P.length} parcella átlaga`}</li>
      </ul>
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
          <span>Lakitelek</span>
        </div>
        <h3 className={styles.headerTitle}>{en ? 'Soil life varies from one measurement to the next' : 'Talajélet: mérésről mérésre ingadozik'}</h3>
        <p className={own.lead}>{site.lead}</p>
      </motion.div>

      <Story label={en ? 'Soil life, step by step' : 'Talajélet lépésenként'} chapters={ch} step={step} onStep={onStep} stage={stage} footer={footer} />
    </div>
  )
}
