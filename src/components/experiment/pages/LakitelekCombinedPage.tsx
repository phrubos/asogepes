'use client'

import LakitelekInfoPage from './LakitelekInfoPage'
import LakitelekChartPage from './LakitelekChartPage'
import LakitelekPhotosPage from './LakitelekPhotosPage'
import LakitelekSoilLifePage from './LakitelekSoilLifePage'
import LakitelekRyePage from './LakitelekRyePage'
import FurtherMeasuresPage from './FurtherMeasuresPage'
import SiteBlocks, { type SiteBlock } from '../season/SiteBlocks'
import { LAKITELEK_YEARS } from '@/lib/seasons'
import styles from './CombinedPage.module.css'

/** Helyszín adatok has an ÉV switch (ticket 033); the chart and the photos show both years, one under the other */
const blocks: SiteBlock[] = [
    { id: 'lakitelek-info', component: <LakitelekInfoPage />, years: LAKITELEK_YEARS, toggle: 'evad-lk' },
    { id: 'lakitelek-chart', component: <LakitelekChartPage />, years: LAKITELEK_YEARS },
    { id: 'lakitelek-hajtas-gyoker', component: <LakitelekRyePage />, years: [2026], phoneHeight: 960 },
    { id: 'lakitelek-talajelet', component: <LakitelekSoilLifePage />, years: LAKITELEK_YEARS, once: true, phoneHeight: 930 },
    { id: 'lakitelek-meresek', component: <FurtherMeasuresPage site="lakitelek" />, years: [2026], phoneHeight: 1300 },
    { id: 'lakitelek-photos', component: <LakitelekPhotosPage />, years: LAKITELEK_YEARS },
]

export default function LakitelekCombinedPage() {
    return (
        <div className={`${styles.combinedWrapper} ${styles.site}`}>
            <SiteBlocks blocks={blocks} sectionClass={styles.section} />
        </div>
    )
}
