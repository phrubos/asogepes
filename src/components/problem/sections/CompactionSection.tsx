'use client'

import CompactionStatsPage from '../pages/CompactionStatsPage'
import styles from '../ProblemNew.module.css'
import SectionTitle from '../SectionTitle'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { bilingual } from '@/lib/i18n/config'

const TITLE = bilingual('Az öntözés okozta tömörödés', 'Irrigation-induced compaction')
const BADGE = bilingual('Kockázatok', 'Risks')

export default function CompactionSection() {
    const locale = useLocale()
    const title = TITLE[locale]
    return (
        <div id="compaction-stats" className={styles.scrollSection}>
            <div className={styles.contentWrapper}>
                <SectionTitle badge={BADGE[locale]} title={title} block="compaction" />
                <CompactionStatsPage />
            </div>
        </div>
    )
}
