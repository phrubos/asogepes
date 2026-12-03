'use client'

import { useMemo } from 'react'
import { ScrollLayout, ScrollSection } from '@/components/shared/ScrollLayout'
import ResearchHeroSection from './sections/ResearchHeroSection'
import MethodologySection from './sections/MethodologySection'
import SzentkiralyCombinedPage from './pages/SzentkiralyCombinedPage'
import SzentkiralyTomatoCombinedPage from './pages/SzentkiralyTomatoCombinedPage'
import KecskemetCombinedPage from './pages/KecskemetCombinedPage'
import LakitelekCombinedPage from './pages/LakitelekCombinedPage'
import PageEnd from '@/components/shared/PageEnd/PageEnd'
import ResearchCitation from './ResearchCitation'
import { szentkiralySeasons, LAKITELEK_YEARS } from '@/lib/seasons'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { bilingual, pagePath } from '@/lib/i18n/config'

const TEXT = bilingual(
    {
        intro: 'Bevezető',
        methodology: 'Módszertan',
        penetrometer: 'Tömörödöttség',
        measured: 'Mért paraméterek',
        bulk: 'Térfogattömeg mérése',
        combi: 'Hőmérséklet, víztelítettség, oldott só',
        lifeMethod: 'Talajélet mérése',
        site: 'Helyszín adatok',
        structure: 'A talajszerkezet változása',
        temp: 'Talajhőmérséklet',
        growth: 'Fejlődés (2026)',
        shootRoot: 'Hajtáshossz és gyökérszövet-sűrűség',
        ryeShootRoot: 'Hajtás és gyökérszövet sűrűség (rozs)',
        further: 'További paraméterek (2026)',
        szkOnion: 'Szentkirály,\nvöröshagyma',
        szkTomato: 'Szentkirály,\nparadicsom',
        photos: 'Fotók és drónfelvételek',
        seven: '7 művelési kombináció eredménye',
        life: 'Talajélet (2025–2026)',
        nextKicker: 'Tovább: Technológia',
        nextTitle: 'Melyik módszert válasszam?',
        nextText: 'Az alkalmazási útmutató a talaj állapota és a kultúra szerint ajánl gépet és művelési sort.',
    },
    {
        intro: 'Introduction',
        methodology: 'Methodology',
        penetrometer: 'Compaction',
        measured: 'Measured parameters',
        bulk: 'Measuring bulk density',
        combi: 'Temperature, water content, dissolved salt',
        lifeMethod: 'Measuring soil life',
        site: 'Site details',
        structure: 'Change in soil structure',
        temp: 'Soil temperature',
        growth: 'Plant growth (2026)',
        shootRoot: 'Shoot length and root density',
        ryeShootRoot: 'Shoot and root density (rye)',
        further: 'Further parameters (2026)',
        szkOnion: 'Szentkirály,\nonion',
        szkTomato: 'Szentkirály,\ntomato',
        photos: 'Photos and drone images',
        seven: 'Results of 7 tillage combinations',
        life: 'Soil life (2025–2026)',
        nextKicker: 'Next: Technology',
        nextTitle: 'Which method should I choose?',
        nextText: 'The application guide recommends a machine and a tillage sequence for the condition of the soil and the crop.',
    },
)

const ONION_YEARS = szentkiralySeasons.seasons.map((s) => s.year)
/** A block shown once per season, one under the other: one rail part per year (`${id}-${year}`, see SiteBlocks) */
const split = (id: string, label: string, years: number[]) => ({ id, label, parts: years.map((y) => ({ id: `${id}-${y}`, label: String(y) })) })

export default function ResearchScrollLayout() {
    return <ResearchSections />
}

function ResearchSections() {
    const locale = useLocale()
    const t = TEXT[locale]
    const sections: ScrollSection[] = useMemo(() => {
        return [
        {
            id: 'hero',
            label: t.intro,
            component: <ResearchHeroSection />,
        },
        {
            id: 'methodology',
            label: t.methodology,
            component: <MethodologySection />,
            subsections: [
                { id: 'methodology-meresek', label: t.measured },
                { id: 'methodology-penetrometer', label: t.penetrometer },
                { id: 'methodology-terfogattomeg', label: t.bulk },
                { id: 'methodology-combi', label: t.combi },
                { id: 'methodology-talajelet', label: t.lifeMethod },
            ],
        },
        {
            id: 'szentkiraly',
            label: t.szkOnion,
            component: <SzentkiralyCombinedPage />,
            subsections: [
                { id: 'szentkiraly-info', label: t.site },
                split('szentkiraly-timeline', t.structure, ONION_YEARS),
                split('szentkiraly-temp', t.temp, ONION_YEARS),
                { id: 'szentkiraly-fejlodes', label: t.growth },
                { id: 'szentkiraly-meresek', label: t.further },
                split('szentkiraly-photos', t.photos, ONION_YEARS),
            ],
        },
        // the tomato field is its own chapter (ticket 033); its id keeps old ?section=szentkiraly-paradicsom links
        {
            id: 'szentkiraly-paradicsom',
            label: t.szkTomato,
            component: <SzentkiralyTomatoCombinedPage />,
            subsections: [
                { id: 'paradicsom-info', label: t.site },
                { id: 'paradicsom-talajszerkezet', label: t.structure },
                { id: 'paradicsom-hajtas-gyoker', label: t.shootRoot },
                { id: 'paradicsom-homerseklet', label: t.temp },
                { id: 'paradicsom-meresek', label: t.further },
                { id: 'paradicsom-fotok', label: t.photos },
            ],
        },
        {
            id: 'kecskemet',
            label: 'Kecskemét-\nBorbás',
            component: <KecskemetCombinedPage />,
            subsections: [
                { id: 'kecskemet-info', label: t.site },
                { id: 'kecskemet-timeline', label: t.structure },
                { id: 'kecskemet-photos', label: t.photos },
            ],
        },
        {
            id: 'lakitelek',
            label: 'Lakitelek',
            component: <LakitelekCombinedPage />,
            subsections: [
                { id: 'lakitelek-info', label: t.site },
                split('lakitelek-chart', t.seven, LAKITELEK_YEARS),
                { id: 'lakitelek-hajtas-gyoker', label: t.ryeShootRoot },
                { id: 'lakitelek-talajelet', label: t.life },
                { id: 'lakitelek-meresek', label: t.further },
                split('lakitelek-photos', t.photos, LAKITELEK_YEARS),
            ],
        },
        ]
    }, [t])

    return (
        <ScrollLayout
                sections={sections}
                resetEventName="reset-research-scroll"
                end={
                    <>
                    <ResearchCitation />
                    <PageEnd
                        next={{
                            href: pagePath('technology', locale, 'application-guide'),
                            kicker: t.nextKicker,
                            title: t.nextTitle,
                            text: t.nextText,
                        }}
                    />
                    </>
                }
            />
    )
}
