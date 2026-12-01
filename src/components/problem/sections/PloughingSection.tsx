'use client'

import PloughingEffectsPage from '../pages/PloughingEffectsPage'
import PloughingStructurePage from '../pages/PloughingStructurePage'
import styles from '../ProblemNew.module.css'
import SectionTitle from '../SectionTitle'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { bilingual } from '@/lib/i18n/config'

const TITLE = bilingual('A szántás korlátai', 'The limits of ploughing')
const BADGE = bilingual('Hatások', 'Effects')

export default function PloughingSection() {
    const locale = useLocale()
    const title = TITLE[locale]
    return (
        <div className={styles.scrollSection}>
            <div className={styles.contentWrapper}>
                {/* Effects subsection */}
                <SectionTitle badge={BADGE[locale]} title={title} block="ploughing-effects" />
                <div id="ploughing-effects" className={styles.combinedSectionCompact}>
                    <PloughingEffectsPage />
                </div>

                <div className={styles.subsectionSpacer} style={{ height: '25vh' }} />

                {/* Structure comparison subsection */}
                <div id="ploughing-structure" className={styles.combinedSectionCompact}>
                    <PloughingStructurePage />
                </div>
            </div>
        </div>
    )
}
