'use client'

import { motion } from 'framer-motion'
import { szentkiralyTomato } from '@/lib/seasons'
import { BadgeIcon } from '../CropIcon'
import SeasonOnly from '../season/SeasonOnly'
import AboveBelowGround from './AboveBelowGround'
// Same page frame as the loose-layer block above it
import styles from './SzentkirályTimelinePage.module.css'
import { useLocale } from '@/lib/i18n/LocaleProvider'

/** Szentkirály tomato: shoot length and roots of 2026 as a block of its own under "A talajszerkezet változása" */
export default function SzentkiralyTomatoGrowthPage() {
  const en = useLocale() === 'en'
  return (
    <div className={styles.timelinePage}>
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
          <SeasonOnly crop="tomato" years={szentkiralyTomato.seasons.map((s) => s.year)} />
        </div>
        <h3 id="hajtas-gyoker-cim" className={styles.headerTitle}>
          {en ? 'Shoot length and root density' : 'Hajtáshossz és gyökérszövet-sűrűség'}
        </h3>
      </motion.div>

      <AboveBelowGround labelledBy="hajtas-gyoker-cim" />
    </div>
  )
}
