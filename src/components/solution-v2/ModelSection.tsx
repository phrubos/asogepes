// ModelSection.tsx - Redesign Layout
import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import {
  Wrench,
  Ruler,
  Gauge,
  CheckCircle2,
  ZoomIn,
  ArrowRight,
  MapPin,
  MoveHorizontal,
  Shovel,
  Weight,
  Timer,
  Pickaxe,
  Link2,
  type LucideIcon,
} from 'lucide-react'
import { modelDetails } from '@/lib/data'
import { lakitelekSeasons, szentkiralyGrowth, szentkiralySeasons, szentkiralyTomato } from '@/lib/seasons'
import ImageLightbox from '@/components/ui/ImageLightbox'
import { pressable } from '@/lib/pressable'
import styles from './ModelSection.module.css'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { bilingual, formatNumber, pagePath, type Locale } from '@/lib/i18n/config'

type ModelId = '38sx' | '38wx' | '40sx'

interface ModelSectionProps {
  modelId: ModelId
}

/** One spec row: its key picks the label and the icon, the value comes from data.ts (manufacturer data) */
type SpecKey = 'width' | 'depth' | 'power' | 'spades' | 'weight' | 'speed' | 'tines' | 'hitch'
const SPEC_ICON: Record<SpecKey, LucideIcon> = {
  width: MoveHorizontal, depth: Ruler, power: Gauge, spades: Shovel, weight: Weight, speed: Timer, tines: Pickaxe, hitch: Link2,
}

const kec = modelDetails['40sx'].fieldApplication.locations[0]
const kecChart = kec.chartData ?? [{ month: '', spade: 0, control: 0 }]
const kecLast = kecChart[kecChart.length - 1]
const seasonOf = <T extends { year: number }>(xs: T[], year: number) => xs.find((x) => x.year === year)

// The figures behind the key results, all from the research data (seasons.ts / data.ts)
const szk25 = seasonOf(szentkiralySeasons.seasons, 2025)?.seasonEnd
const szk26 = seasonOf(szentkiralySeasons.seasons, 2026)?.seasonEnd
const tomato26 = seasonOf(szentkiralyTomato.seasons, 2026)
const shoots = tomato26?.facts.find((f) => f.label === 'Hajtáshossz')
const bulb = seasonOf(szentkiralyGrowth.seasons, 2026)?.catchUp
const lk2025 = seasonOf(lakitelekSeasons.seasons, 2025)
const lk2026 = seasonOf(lakitelekSeasons.seasons, 2026)
// plot I, 2025: the measured values (30.5 → 32.0 cm on the thesis chart), not the old model summary
const lakI = lk2025?.parcels.find((p) => p.num === 'I.')?.values ?? []
/** The 2025 parcel without a spading machine (szántás + kombinátor, V.): what the spaded plots compare to */
const lkPlain = lk2025?.parcels.find((p) => p.num === 'V.')
const lkLast = (lk2025?.chartLabels.length ?? 1) - 1
const lkDeep26 = lk2026?.parcels.find((p) => p.num === 'I.')
const lkMay26 = lk2026?.parcels.map((p) => p.values[1]) ?? []

/** `group` overrides the season column's chip (40SX: one Lakitelek I. column for 2025–2026) */
type Result = { year: number; place: string; section: string; fact: string; group?: string }

/**
 * Every model's copy in one language (ticket 032). In the trials every plain spading treatment in both
 * seasons was the 38SX, the 45 cm deep spading the 40SX, subsoiling + spading the 38WX (Lakitelek II., VI.).
 */
function modelText(locale: Locale) {
  const en = locale === 'en'
  const cm = (v: number) => formatNumber(v, locale, Number.isInteger(v) ? 0 : 1)
  const range = (num: string) => {
    const p = lk2025?.parcels.find((x) => x.num === num)
    return p ? `${p.values[0]} → ${p.values[lkLast]}` : ''
  }
  // researcher review 2026-11-30: only plot VII. (ploughing + spading) is quoted, the III. range is dropped
  const sxRanges = range('VII.')
  const wxRanges = ['II.', 'VI.'].map(range).join(en ? ' and ' : ' és ')
  const sx38: Result[] = []
  if (szk25) {
    sx38.push({
      year: 2025,
      place: en ? 'Szentkirály, onion' : 'Szentkirály, vöröshagyma',
      section: 'szentkiraly-timeline',
      fact: en
        ? `In June the soil was optimally loose to ${cm(szk25.spade)} cm, on the control to ${cm(szk25.control)} cm`
        : `Júniusban ${cm(szk25.spade)} cm-ig optimálisan laza volt a talaj, a kontrollon ${cm(szk25.control)} cm-ig`,
    })
  }
  if (lkPlain?.values) {
    const plain = `${lkPlain.values[0]} → ${lkPlain.values[lkLast]}`
    sx38.push({
      year: 2025,
      place: en ? 'Lakitelek, processing tomato' : 'Lakitelek, ipari paradicsom',
      section: 'lakitelek-chart',
      fact: en
        ? `May → August: ${sxRanges} cm with the spading machine, ${plain} cm without it`
        : `Május → augusztus: ásógéppel ${sxRanges} cm, ásógép nélkül ${plain} cm`,
    })
  }
  if (szk26) {
    sx38.push({
      year: 2026,
      place: en ? 'Szentkirály, onion' : 'Szentkirály, vöröshagyma',
      section: 'szentkiraly-timeline',
      fact: en
        ? `Three months after emergence, at the end of June, optimally loose to ${cm(szk26.spade)} cm, on the control to ${cm(szk26.control)} cm`
        : `A kelés után 3 hónappal, június végén ${cm(szk26.spade)} cm-ig optimálisan laza, a kontrollon ${cm(szk26.control)} cm-ig`,
    })
  }
  if (bulb) {
    sx38.push({
      year: 2026,
      place: en ? 'Szentkirály, bulb size' : 'Szentkirály, hagymafej',
      section: 'szentkiraly-fejlodes',
      fact: en
        ? `At the end of June the bulbs were ${bulb.mm} mm; the control plot reached this size a month later`
        : `Június végén a hagymafej ${bulb.mm} mm-es, a kontroll táblán ezt a méretet 1 hónappal később érte el`,
    })
  }
  if (tomato26) {
    // the June measurement is 40 days after planting; whole centimetres as the researcher quotes them
    const a = Math.round(tomato26.values.A[1])
    const k = Math.round(tomato26.values.K[1])
    const shootsEn = shoots ? ` In July the shoots were ${shoots.spade} cm, on the control ${shoots.control} cm.` : ''
    const shootsHu = shoots ? ` Júliusban a hajtáshossz ${shoots.spade} cm, a kontroll területen ${shoots.control} cm.` : ''
    sx38.push({
      year: 2026,
      place: en ? 'Szentkirály, processing tomato' : 'Szentkirály, ipari paradicsom',
      section: 'szentkiraly-paradicsom',
      fact: en
        ? `40 days after planting the soil is still optimally loose to ${a} cm, on the control only to ${k} cm.${shootsEn}`
        : `Ültetés után 40 nappal még ${a} cm-ig optimálisan laza a talaj, a kontroll területen csak ${k} cm-ig.${shootsHu}`,
    })
  }

  const sx40: Result[] = [
    {
      year: 2025,
      place: en ? `${kec.name}, processing tomato` : `${kec.name}, ipari paradicsom`,
      section: 'kecskemet-timeline',
      fact: en
        ? `40 days after planting: ${kecLast.spade} cm optimally loose layer, ${kecLast.control} cm on the control`
        : `Az ültetés után 40 nappal ${kecLast.spade} cm optimálisan laza réteg, a kontrollon ${kecLast.control} cm`,
    },
    {
      year: 2025,
      group: '2025–2026',
      place: en ? 'Lakitelek, plot I · 2025, processing tomato' : 'Lakitelek, I. parcella · 2025, ipari paradicsom',
      section: 'lakitelek-chart',
      fact: en
        ? `Deep spading alone: optimally loose layer ${lakI[0]} → ${lakI[lakI.length - 1]} cm (May → August)`
        : `Mélyásógépezés önállóan: az optimálisan laza réteg ${lakI[0]} → ${lakI[lakI.length - 1]} cm (május → augusztus)`,
    },
  ]
  if (lkDeep26 && lkMay26.length) {
    const range = `${Math.floor(Math.min(...lkMay26))}–${Math.ceil(Math.max(...lkMay26))}`
    sx40.push({
      year: 2026,
      group: '2025–2026',
      place: en ? 'Lakitelek, plot I · 2026, rye' : 'Lakitelek, I. parcella · 2026, rozs',
      section: 'lakitelek-chart',
      fact: en
        ? `In April this was the most favourable plot (loose to ${cm(lkDeep26.values[0])} cm); by May every plot had settled to ${range} cm`
        : `Áprilisban ez volt a legoptimálisabb parcella (${cm(lkDeep26.values[0])} cm-ig laza); májusra minden parcella ${range} cm-re tömörödött`,
    })
  }

  const wx38: Result[] = [
    {
      year: 2025,
      place: en ? 'Lakitelek, plots II and VI' : 'Lakitelek, II. és VI. parcella',
      section: 'lakitelek-chart',
      fact: en
        ? `Subsoiling (50 cm) + spading, May → August: ${wxRanges} cm`
        : `Lazítás (50 cm) + ásás, május → augusztus: ${wxRanges} cm`,
    },
  ]
  const lk26 = (num: string) => lk2026?.parcels.find((p) => p.num === num)
  const ii26 = lk26('II.')
  const vi26 = lk26('VI.')
  if (ii26 && vi26) {
    wx38.push({
      year: 2026,
      place: en ? 'Lakitelek, plots II and VI (rye)' : 'Lakitelek, II. és VI. parcella (rozs)',
      section: 'lakitelek-chart',
      fact: en
        ? `April: ${cm(ii26.values[0])} and ${cm(vi26.values[0])} cm optimally loose layer; May: ${cm(ii26.values[1])} and ${cm(vi26.values[1])} cm`
        : `Áprilisban ${cm(ii26.values[0])} és ${cm(vi26.values[0])} cm optimálisan laza réteg, májusban ${cm(ii26.values[1])} és ${cm(vi26.values[1])} cm`,
    })
  }
  if (szk25) {
    wx38.push({
      year: 2025,
      place: en ? 'Szentkirály, onion' : 'Szentkirály, vöröshagyma',
      section: 'szentkiraly-timeline',
      fact: en
        ? `55 cm subsoiling, then the 38SX spaded: optimally loose to ${cm(szk25.spade)} cm in June (control ${cm(szk25.control)} cm)`
        : `55 cm-es lazítás, utána a 38SX ásott: júniusban ${cm(szk25.spade)} cm-ig optimálisan laza (kontroll: ${cm(szk25.control)} cm)`,
    })
  }
  wx38.sort((a, b) => a.year - b.year)

  // Blocks shown once per season on /kutatas: link the season the fact is from, not the block's first year
  const SPLIT = new Set(['szentkiraly-timeline', 'szentkiraly-temp', 'szentkiraly-photos', 'lakitelek-chart', 'lakitelek-photos'])
  const toSeason = (rs: Result[]) => rs.map((r) => (SPLIT.has(r.section) ? { ...r, section: `${r.section}-${r.year}` } : r))
  const results: Record<ModelId, Result[]> = { '38sx': toSeason(sx38), '38wx': toSeason(wx38), '40sx': toSeason(sx40) }
  const aside: Record<ModelId, string> = en
    ? {
        '38sx': 'Every plain spading treatment (without subsoiling) in both seasons was done with this machine.',
        '38wx': 'Wherever subsoiling went with spading, this machine did it: at Lakitelek on plots II and VI.',
        '40sx': 'The 45 cm deep spading was done with this machine: in 2025 at Kecskemét-Borbás and on plot I at Lakitelek, where the measurements continued in 2026.',
      }
    : {
        '38sx': 'Mindkét évben minden lazítás nélküli ásógépes kezelés ezzel a géppel készült.',
        '38wx': 'Ahol a lazítás az ásással járt együtt, ez a gép dolgozott: Lakiteleken a II. és VI. parcellán.',
        '40sx': 'A 45 cm-es mélyásás ezzel a géppel készült: 2025-ben Kecskemét-Borbáson és Lakiteleken, az I. parcellán, ahol 2026-ban is folytatódtak a mérések.',
      }
  return { results, aside }
}

const MODEL_TEXT = { hu: modelText('hu'), en: modelText('en') }
const groupOf = (r: Result) => r.group ?? String(r.year)

const TEXT = bilingual(
  {
    specs: 'Műszaki adatok',
    specLabels: {
      width: 'Munkaszélesség', depth: 'Munkamélység', power: 'Teljesítményigény', spades: 'Ásók száma',
      weight: 'Tömeg', speed: 'Ideális munkasebesség', tines: 'Lazítókések', hitch: 'Függesztés',
    } as Record<SpecKey, string>,
    source: 'Gyári adatok, változattól függően (imants.com)',
    features: 'Főbb jellemzők',
    results: 'Főbb eredmények',
    toResearch: 'Részletek a Kutatás oldalon',
    alts: ['38SX Nagy szériás ásógép', '38WX Lazítókéses ásógép', '40SX Mélyásógép'],
  },
  {
    specs: 'Specifications',
    specLabels: {
      width: 'Working width', depth: 'Working depth', power: 'Power requirement', spades: 'Spades',
      weight: 'Weight', speed: 'Ideal working speed', tines: 'Subsoiler tines', hitch: 'Linkage',
    },
    source: 'Manufacturer data, depending on the variant (imants.com)',
    features: 'Key features',
    results: 'Key results',
    toResearch: 'Details on the Research page',
    alts: ['38SX standard spading machine', '38WX spading machine with subsoiler tines', '40SX deep spading machine'],
  },
)

const NEXT_SECTION: Record<ModelId, string> = { '38sx': 'szentkiraly-timeline', '38wx': 'lakitelek-chart', '40sx': 'kecskemet-timeline' }

export default function ModelSection({ modelId }: ModelSectionProps) {
  const locale = useLocale()
  const t = TEXT[locale]
  const { results: RESULTS, aside: ASIDE } = MODEL_TEXT[locale]
  const results = RESULTS[modelId]
  const base = modelDetails[modelId]
  // English: the model type and specs from data.ts' typeEn / specsEn
  const model = locale === 'en' ? { ...base, type: base.typeEn, specs: base.specsEn } : base
  const [lightboxOpen, setLightboxOpen] = useState(false)


  return (
    <section className={styles.compactSection}>
      {/* Header */}
      <motion.div
        className={styles.sectionHeader}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className={styles.titleRow}>
          <h2 className={styles.modelName}>{model.name}</h2>
          <span className={styles.typeBadge}>{model.type}</span>
        </div>
      </motion.div>

      <div className={styles.mainLayout}>
        {/* Top Row: Image (Left) + Specs (Right) */}
        <div className={styles.topRow}>

          {/* Image Card */}
          <motion.div
            className={styles.imageCard}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            {...pressable(() => setLightboxOpen(true), `${locale === 'en' ? 'Enlarge' : 'Nagyítás'}: ${model.name} ${model.type}`)}
          >
            <Image
              src={model.image}
              alt={`${model.name} ${model.type}`}
              width={800}
              height={600}
              className={styles.machineImage}
              priority
            />
            <div className={styles.zoomIndicator}><ZoomIn size={18} /></div>
          </motion.div>

          {/* Specs Panel */}
          <motion.div
            className={styles.specsPanel}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className={styles.panelHeader}>
              <Wrench size={24} color="var(--color-gold)" /> {t.specs}
              <span className={styles.specSource}>{t.source}</span>
            </div>

            <div className={styles.specsBoxContainer}>
              {model.specs.rows.map((row) => {
                const Icon = SPEC_ICON[row.key as SpecKey]
                return (
                  <div key={row.key} className={styles.specRow}>
                    <div className={styles.specIconBox}><Icon size={20} aria-hidden="true" /></div>
                    <div className={styles.specContent}>
                      <span className={styles.specLabel}>{t.specLabels[row.key as SpecKey]}</span>
                      <span className={styles.specValue}>{row.value}</span>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className={styles.featuresList}>
              <div className={styles.featuresTitle}>{t.features}</div>
              {model.specs.features.map((feature, idx) => (
                <div key={idx} className={styles.featureItem}>
                  <CheckCircle2 size={16} />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Bottom Row: what this model did in the trials, both seasons (ticket 032) */}
        <motion.div
          className={styles.resultsCard}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          {/* top line: title, the model's role in the trials, the link; below it one column per season */}
          <div className={styles.resultsTop}>
            <div className={styles.resultsIntro}>
              <div className={styles.resultsHeader}>
                <MapPin size={20} /> {t.results}
              </div>
              <p className={styles.resultsDesc}>{ASIDE[modelId]}</p>
            </div>
            <Link href={pagePath('research', locale, NEXT_SECTION[modelId])} className={styles.detailsLink}>
              {t.toResearch} <ArrowRight size={16} />
            </Link>
          </div>
          {results.length > 0 && (
            <div className={styles.resultYears}>
              {[...new Set(results.map(groupOf))].map((group) => (
                <div key={group} className={styles.resultYear}>
                  <span className={styles.yearChip}>{group}</span>
                  <ul className={styles.resultList}>
                    {results.filter((r) => groupOf(r) === group).map((r) => (
                      <li key={r.place} className={styles.resultText}>
                        <Link href={pagePath('research', locale, r.section)} className={styles.resultPlace}>
                          {r.place}
                        </Link>
                        <span>{r.fact}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      <ImageLightbox
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        src={model.image}
        alt={`${model.name} - ${model.type}`}
        images={[
          { src: '/images/38SX_new.jpeg', alt: t.alts[0] },
          { src: '/images/38WX_new.jpeg', alt: t.alts[1] },
          { src: '/images/40SX_new.jpeg', alt: t.alts[2] }
        ]}
        initialIndex={modelId === '38sx' ? 0 : modelId === '38wx' ? 1 : 2}
      />
    </section>
  )
}
