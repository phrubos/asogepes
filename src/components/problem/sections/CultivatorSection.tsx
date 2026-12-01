'use client'

import CultivatorProblemsPage from '../pages/CultivatorProblemsPage'
import CultivatorComparisonPage from '../pages/CultivatorComparisonPage'
import styles from '../ProblemNew.module.css'
import SectionTitle from '../SectionTitle'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { bilingual } from '@/lib/i18n/config'

const TITLE = bilingual('A szántóföldi kultivátor korlátai', 'The limits of the field cultivator')
const BADGE = bilingual('Problémák', 'Problems')

export default function CultivatorSection() {
    const locale = useLocale()
    const title = TITLE[locale]
    return (
        <div className={styles.scrollSection}>
            <div className={styles.contentWrapper}>
                {/* Problems subsection */}
                <div id="cultivator-problems" className={styles.combinedSection}>
                    <SectionTitle badge={BADGE[locale]} title={title} block="cultivator-problems" />
                    <CultivatorProblemsPage />
                </div>

                <div className={styles.subsectionSpacer} style={{ height: '10vh' }} />

                {/* Comparison subsection */}
                <div id="cultivator-comparison" className={styles.combinedSection}>
                    <CultivatorComparisonPage />
                </div>
            </div>
        </div>
    )
}
