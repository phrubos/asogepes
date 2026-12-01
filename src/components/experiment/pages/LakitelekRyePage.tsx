'use client'

import { motion } from 'framer-motion'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { BadgeIcon } from '../CropIcon'
import SeasonOnly from '../season/SeasonOnly'
import LakitelekRyeBoard from './LakitelekRyeBoard'
// Same page frame as the other location blocks
import styles from './SzentkirályTimelinePage.module.css'

/** Lakitelek: the seven rye bundles of May 2026 as a block of its own above Talajélet */
export default function LakitelekRyePage() {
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
          <BadgeIcon crop="rye" />
          <span>Lakitelek</span>
        </div>
        <div className={styles.seasonRow}>
          <SeasonOnly crop="rye" years={[2026]} />
        </div>
        <h3 className={styles.headerTitle}>{en ? 'Shoot and root density (rye)' : 'Hajtás és gyökérszövet sűrűség (rozs)'}</h3>
      </motion.div>

      <LakitelekRyeBoard />
    </div>
  )
}
