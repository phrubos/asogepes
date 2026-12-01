'use client'

import { motion } from 'framer-motion'
import { locations } from '@/lib/data'
import { BadgeIcon } from '../CropIcon'
import { SeasonLabel } from '../season/SeasonOnly'
import { useSeason } from '../season/SeasonContext'
import styles from './LakitelekPhotosPage.module.css'
import LakitelekFieldStrips from './LakitelekFieldStrips'
import PhotoViewer from '@/components/shared/PhotoViewer/PhotoViewer'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { useResearchData } from '@/lib/i18n/useResearchData'


/** The drone photo viewer of each season: 2025 ortho / thermal, 2026 the ortho / thermal pairs, then the whole field at three dates (photo / NDVI, ticket 035). The 2026 rye bundles are in További paraméterek. */
export default function LakitelekPhotosPage() {
  const { year } = useSeason()
  const data = useResearchData(locations).lakitelek
  const en = useLocale() === 'en'
  return (
    <div className={styles.container}>
      {/* Header */}
      <motion.div
        className={styles.header}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className={styles.headerBadge}>
          <BadgeIcon crop={year === 2025 ? 'tomato' : 'rye'} />
          <span>Lakitelek</span>
        </div>
        <SeasonLabel crop={year === 2025 ? 'tomato' : 'rye'} switchAt="lakitelek-info" />
        <h3 className={styles.headerTitle}>{en ? 'Photos and drone images' : 'Fotók és drónfelvételek'}</h3>
      </motion.div>

      {/* Content */}
      <motion.div
        className={styles.content}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <PhotoViewer items={(year === 2026 ? data.photos2026 : data.photos) || []} />
        {year === 2026 && <LakitelekFieldStrips legend={data.photos2026[0]?.legend} />}
      </motion.div>
    </div>
  )
}
