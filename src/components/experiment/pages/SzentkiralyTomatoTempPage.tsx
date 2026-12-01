'use client'

import { motion } from 'framer-motion'
import TemperatureSeriesChart from '../TemperatureSeriesChart'
import { szentkiralyTomato } from '@/lib/seasons'
import { BadgeIcon } from '../CropIcon'
import SeasonOnly from '../season/SeasonOnly'
// same frame as the onion field's temperature block
import styles from './SzentkirályTempPage.module.css'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { useResearchData } from '@/lib/i18n/useResearchData'

/** Szentkirály tomato field, soil temperature at 10 and 20 cm, 3 measurements in 2026 (ticket 033) */
export default function SzentkiralyTomatoTempPage() {
  const site = useResearchData(szentkiralyTomato)
  const en = useLocale() === 'en'
  const season = site.seasons[site.seasons.length - 1]
  return (
    <div className={styles.container}>
      <motion.div
        className={styles.header}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className={styles.headerBadge}>
          <BadgeIcon crop="tomato" />
          <span>{en ? 'Szentkirály, processing tomato' : 'Szentkirály, ipari paradicsom'}</span>
        </div>
        <div className={styles.seasonRow}>
          <SeasonOnly crop="tomato" years={site.seasons.map((s) => s.year)} />
        </div>
        <h3 className={styles.headerTitle}>{en ? 'Soil temperature' : 'Talajhőmérséklet'}</h3>
      </motion.div>
      <motion.div
        className={`${styles.chartContainer} ${styles.chartWide}`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        <TemperatureSeriesChart data={season.temperature} />
      </motion.div>
    </div>
  )
}
