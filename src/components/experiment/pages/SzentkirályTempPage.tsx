'use client'

import { motion } from 'framer-motion'
import TemperatureChart from '../TemperatureChart'
import TemperatureSeriesChart from '../TemperatureSeriesChart'
import { locations } from '@/lib/data'
import { szentkiralySeasons, findSeason } from '@/lib/seasons'
import { BadgeIcon } from '../CropIcon'
import { useSeason } from '../season/SeasonContext'
import { SeasonLabel } from '../season/SeasonOnly'
import styles from './SzentkirályTempPage.module.css'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { useResearchData } from '@/lib/i18n/useResearchData'

const data = locations.szentkiraly
const SITE = szentkiralySeasons

export default function SzentkirályTempPage() {
    const site = useResearchData(SITE)
    const en = useLocale() === 'en'
    const { year } = useSeason()
    const season = findSeason(site, year) ?? site.seasons[site.seasons.length - 1]
    // One measurement day per depth (2025): the original two-depth chart; several days: the series chart
    const single = season.temperature.depths.every((d) => d.points.length === 1)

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
                    <BadgeIcon crop="onion" />
                    <span>{en ? 'Szentkirály, onion' : 'Szentkirály, vöröshagyma'}</span>
                </div>
                <div className={styles.seasonRow}>
                    <SeasonLabel crop="onion" switchAt="szentkiraly-info" />
                </div>
                <h3 className={styles.headerTitle}>{en ? 'Soil temperature' : 'Talajhőmérséklet'}</h3>
            </motion.div>

            {/* Content */}
            <motion.div
                className={`${styles.chartContainer} ${single ? '' : styles.chartWide}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
            >
                {single
                    ? <TemperatureChart key={season.year} data={data.temperatureData} />
                    : <TemperatureSeriesChart key={season.year} data={season.temperature} />}
            </motion.div>
        </div>
    )
}
