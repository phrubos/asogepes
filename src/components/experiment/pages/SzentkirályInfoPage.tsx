'use client'

import { motion } from 'framer-motion'
import { szentkiralySeasons, findSeason, type Treatment } from '@/lib/seasons'
import { szentkiralyOnionField, szentkiralyOnionField2025, SZK_ONION_PIN } from '@/lib/field-maps'
import { useSeason } from '../season/SeasonContext'
import SeasonSwitch from '../season/SeasonSwitch'
import FieldMapCard from '../fieldmap/FieldMapCard'
import SiteInfoLayout, { siteFacts } from '../fieldmap/SiteInfoLayout'
import styles from './SzentkirályInfoPage.module.css'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { bilingual } from '@/lib/i18n/config'
import { researchData } from '@/lib/i18n/useResearchData'

const TEXT = bilingual(
  {
    twoWay: 'Vöröshagymában, kontroll és ásógépes parcella.',
    many: (n: number) => `Vöröshagymában ${n} különböző művelési típus.`,
    badge: '01. helyszín',
    title: 'Szentkirály, vöröshagyma',
    mapTitle: 'Szentkirály · hagymatábla',
    steps: (year: number) => `MŰVELÉSI LÉPÉSEK · ${year}`,
    base: 'Közös alap',
  },
  {
    twoWay: 'In onion, a control and a spaded plot.',
    many: (n: number) => `In onion, ${n} different tillage types.`,
    badge: 'Site 01',
    title: 'Szentkirály, onion',
    mapTitle: 'Szentkirály · onion field',
    steps: (year: number) => `TILLAGE STEPS · ${year}`,
    base: 'Common base',
  },
)

const SITE = szentkiralySeasons
// the onion fields only (ticket 033): the tomato field has its own chapter and map.
// The onion moved: 2025 and 2026 are two fields, the year switch dims the other one
const FIELDS = [szentkiralyOnionField2025, szentkiralyOnionField]
const OFF_2025 = [szentkiralyOnionField.id]
const OFF_2026 = [szentkiralyOnionField2025.id]

function TreatmentCard({ t }: { t: Treatment }) {
  const spade = t.role === 'spade'
  return (
    <div className={`${styles.treatment} ${spade ? styles.treatmentSpade : styles.treatmentControl} ${t.deep ? styles.treatmentDeep : ''}`}>
      <div className={styles.treatmentHeader}>
        <span className={styles.treatmentBadge}>{t.label}</span>
      </div>
      <ul className={styles.treatmentList}>
        {t.steps.map((step, i) => (
          <li key={i}>
            {/ásógép|spading/i.test(step) ? <strong>{step}</strong> : step}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function SzentkirályInfoPage() {
  const { year } = useSeason()
  const locale = useLocale()
  const t = TEXT[locale]
  const site = researchData(SITE, locale)
  const season = findSeason(site, year) ?? site.seasons[site.seasons.length - 1]
  const info = season.info
  const control = season.treatments.find((t) => t.role === 'control' && !t.deep)
  const spade = season.treatments.find((t) => t.role === 'spade' && !t.deep)
  const twoWay = season.treatments.length === 2 && control && spade
  const facts = siteFacts(info, undefined, locale)
  const lead = twoWay ? t.twoWay : t.many(season.treatments.length)

  return (
    <SiteInfoLayout
      crop="onion"
      badge={t.badge}
      season={<SeasonSwitch small />}
      title={t.title}
      lead={lead}
      facts={facts}
      factsKey={season.year}
      map={
        <FieldMapCard
          site="szentkiraly"
          title={t.mapTitle}
          fields={FIELDS}
          pin={SZK_ONION_PIN}
          inactive={season.year === 2025 ? OFF_2025 : OFF_2026}
        />
      }
    >
      {/* Treatments: kontroll vs ásógép (two), or a shared base plus every treatment (more) */}
      <motion.div
        key={`treat-${season.year}`}
        className={twoWay ? styles.treatmentComparison : styles.treatmentMulti}
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        <h3 className={styles.treatmentMainHeader}>{t.steps(season.year)}</h3>

        {twoWay ? (
          <>
            <TreatmentCard t={control} />
            <div className={styles.treatmentVs}>
              <span>VS</span>
            </div>
            <TreatmentCard t={spade} />
          </>
        ) : (
          <>
            {info.base && (
              <div className={styles.treatmentBase}>
                <span className={styles.treatmentBaseLabel}>{t.base}</span>
                <span className={styles.treatmentBaseText}>{info.base}</span>
                {info.treatmentNote && <span className={styles.treatmentBaseNote}>{info.treatmentNote}</span>}
              </div>
            )}
            {season.treatments.map((t) => <TreatmentCard key={t.id} t={t} />)}
          </>
        )}
      </motion.div>
    </SiteInfoLayout>
  )
}
