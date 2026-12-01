'use client'

import { motion } from 'framer-motion'
import Timeline from '../Timeline'
import { szentkiralySeasons, findSeason } from '@/lib/seasons'
import { BadgeIcon } from '../CropIcon'
import { useSeason } from '../season/SeasonContext'
import { SeasonLabel } from '../season/SeasonOnly'
import styles from './SzentkirályTimelinePage.module.css'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { useResearchData } from '@/lib/i18n/useResearchData'

const SITE = szentkiralySeasons

export default function SzentkirályTimelinePage() {
  const { year } = useSeason()
  const site = useResearchData(SITE)
  const en = useLocale() === 'en'
  const season = findSeason(site, year) ?? site.seasons[site.seasons.length - 1]
  const ll = season.looseLayer

  return (
    <div className={styles.timelinePage}>
      {/* Compact Header */}
      <motion.div
        className={styles.header}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className={styles.headerBadge}>
          <BadgeIcon crop="onion" />
          <span>{en ? 'Szentkirály, onion' : 'Szentkirály, vöröshagyma'}</span>
        </div>
        <div className={styles.seasonRow}>
          <SeasonLabel crop="onion" switchAt="szentkiraly-info" />
        </div>
        <h3 className={styles.headerTitle}>{en ? 'Change in soil structure' : 'A talajszerkezet változása'}</h3>
      </motion.div>

      {/* Timeline Chart: remounted per season so the bars grow again */}
      <motion.div
        className={styles.chartContainer}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15 }}
      >
        <Timeline
          key={season.year}
          title={ll.title}
          dates={ll.dates}
          scaleMax={site.looseLayerMax}
          series={season.treatments.map((t) => ({
            key: t.id,
            label: t.label,
            short: t.short,
            role: t.role,
            deep: t.deep,
            flag: t.flag,
            values: ll.values[t.id],
          }))}
          cards={ll.cards.map((c) => ({ key: c.treatmentId, title: c.title, text: c.text }))}
          summary={ll.summary}
          uniform
        />
      </motion.div>
    </div>
  )
}
