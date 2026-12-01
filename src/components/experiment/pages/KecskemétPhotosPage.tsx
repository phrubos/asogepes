'use client'

import { motion } from 'framer-motion'
import { locations } from '@/lib/data'
import { BadgeIcon } from '../CropIcon'
import SeasonOnly from '../season/SeasonOnly'
import styles from './KecskemétPhotosPage.module.css'
import PhotoViewer from '@/components/shared/PhotoViewer/PhotoViewer'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { useResearchData } from '@/lib/i18n/useResearchData'


export default function KecskemétPhotosPage() {
    const data = useResearchData(locations).kecskemet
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
                    <BadgeIcon crop="tomato" />
                    <span>Kecskemét-Borbás</span>
                </div>
                <SeasonOnly crop="tomato" years={[2025]} />
                <h3 className={styles.headerTitle}>{en ? 'Photos and drone images' : 'Fotók és drónfelvételek'}</h3>
            </motion.div>

            {/* Content */}
            <motion.div
                className={styles.content}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
            >
                <PhotoViewer items={data.photos || []} />
            </motion.div>
        </div>
    )
}
