'use client'

import SzentkiralyTomatoInfoPage from './SzentkiralyTomatoInfoPage'
import SzentkiralyTomatoPage from './SzentkiralyTomatoPage'
import SzentkiralyTomatoGrowthPage from './SzentkiralyTomatoGrowthPage'
import SzentkiralyTomatoTempPage from './SzentkiralyTomatoTempPage'
import FurtherMeasuresPage from './FurtherMeasuresPage'
import SzentkirályPhotosPage from './SzentkirályPhotosPage'
import SiteBlocks, { type SiteBlock } from '../season/SiteBlocks'
import styles from './CombinedPage.module.css'

/** Szentkirály, the processing tomato field (ticket 033), measured in 2026 */
const blocks: SiteBlock[] = [
    { id: 'paradicsom-info', component: <SzentkiralyTomatoInfoPage />, years: [2026] },
    { id: 'paradicsom-talajszerkezet', component: <SzentkiralyTomatoPage />, years: [2026] },
    { id: 'paradicsom-hajtas-gyoker', component: <SzentkiralyTomatoGrowthPage />, years: [2026] },
    { id: 'paradicsom-homerseklet', component: <SzentkiralyTomatoTempPage />, years: [2026] },
    { id: 'paradicsom-meresek', component: <FurtherMeasuresPage site="tomato" />, years: [2026], phoneHeight: 790 },
    { id: 'paradicsom-fotok', component: <SzentkirályPhotosPage site="tomato" />, years: [2026] },
]

export default function SzentkiralyTomatoCombinedPage() {
    return (
        <div className={`${styles.combinedWrapper} ${styles.site}`}>
            <SiteBlocks blocks={blocks} sectionClass={styles.section} />
        </div>
    )
}
