'use client'

import { motion } from 'framer-motion'
import { MapPin } from 'lucide-react'
import { locations } from '@/lib/data'
import SeasonOnly, { SeasonLabel } from '../season/SeasonOnly'
import { useSeason } from '../season/SeasonContext'
import styles from './SzentkirályPhotosPage.module.css'
import PhotoViewer from '@/components/shared/PhotoViewer/PhotoViewer'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { useResearchData } from '@/lib/i18n/useResearchData'

/** Shown once per season, one under the other (ticket 035): 2025 photos, 2026 drone ortho / thermal pairs.
 *  site="tomato": the tomato field's 2026 drone pairs (its chapter has a single season). */
export default function SzentkirályPhotosPage({ site }: { site?: 'tomato' }) {
    const { year } = useSeason()
    const data = useResearchData(locations).szentkiraly
    const en = useLocale() === 'en'
    const tomato = site === 'tomato'
    const items = (tomato ? data.tomatoPhotos2026 : year === 2026 ? data.photos2026 : data.photos) || []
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
                    <MapPin size={12} />
                    <span>{tomato ? (en ? 'Szentkirály, tomato' : 'Szentkirály, paradicsom') : 'Szentkirály'}</span>
                </div>
                {tomato ? <SeasonOnly years={[2026]} /> : <SeasonLabel switchAt="szentkiraly-info" />}
                <h3 className={styles.headerTitle}>{en ? 'More photos' : 'Egyéb fotók'}</h3>
            </motion.div>

            {/* Content */}
            <motion.div
                className={styles.content}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
            >
                <PhotoViewer items={items} />
            </motion.div>
        </div>
    )
}
