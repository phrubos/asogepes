'use client'

import SzentkirályInfoPage from './SzentkirályInfoPage'
import SzentkirályTimelinePage from './SzentkirályTimelinePage'
import SzentkirályTempPage from './SzentkirályTempPage'
import SzentkirályPhotosPage from './SzentkirályPhotosPage'
import SzentkiralyGrowthPage from './SzentkiralyGrowthPage'
import FurtherMeasuresPage from './FurtherMeasuresPage'
import SiteBlocks, { type SiteBlock } from '../season/SiteBlocks'
import { szentkiralySeasons } from '@/lib/seasons'
import styles from './CombinedPage.module.css'

const YEARS = szentkiralySeasons.seasons.map((s) => s.year)

/**
 * Szentkirály, onion field only (ticket 033); the tomato field is its own chapter. Helyszín adatok has
 * an ÉV switch; the loose layer, the soil temperature and the photos show both years, one under the other.
 */
const blocks: SiteBlock[] = [
    { id: 'szentkiraly-info', component: <SzentkirályInfoPage />, years: YEARS, toggle: 'evad-szk' },
    { id: 'szentkiraly-timeline', component: <SzentkirályTimelinePage />, years: YEARS },
    { id: 'szentkiraly-temp', component: <SzentkirályTempPage />, years: YEARS },
    { id: 'szentkiraly-fejlodes', component: <SzentkiralyGrowthPage />, years: [2026], phoneHeight: 760 },
    { id: 'szentkiraly-meresek', component: <FurtherMeasuresPage site="onion" />, years: [2026], phoneHeight: 790 },
    { id: 'szentkiraly-photos', component: <SzentkirályPhotosPage />, years: YEARS },
]

export default function SzentkiralyCombinedPage() {
    return (
        <div className={`${styles.combinedWrapper} ${styles.site}`}>
            <SiteBlocks blocks={blocks} sectionClass={styles.section} />
        </div>
    )
}
