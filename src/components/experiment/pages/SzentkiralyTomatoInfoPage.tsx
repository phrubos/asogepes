'use client'

import { Layers, Leaf, Droplets, Calendar, Gauge } from 'lucide-react'
import { szentkiralyTomato as TOMATO } from '@/lib/seasons'
import { szentkiralyTomatoField, SZK_TOMATO_PIN } from '@/lib/field-maps'
import SeasonOnly from '../season/SeasonOnly'
import FieldMapCard from '../fieldmap/FieldMapCard'
import SiteInfoLayout, { type Fact } from '../fieldmap/SiteInfoLayout'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { bilingual } from '@/lib/i18n/config'
import { useResearchData } from '@/lib/i18n/useResearchData'

const TEXT = bilingual(
  {
    badge: '01. helyszín',
    title: 'Szentkirály, ipari paradicsom',
    lead: 'Ipari paradicsom kultúra, két művelési típus: kombinátorozott és ásógépezett parcellák.',
    mapTitle: 'Szentkirály · paradicsomtábla',
    facts: [
      { label: 'Talaj', value: 'Réti csernozjom' },
      { label: 'Kultúra', value: 'Ipari paradicsom', sub: 'kezelésenként 1,4 ha' },
      { label: 'Öntözés', value: 'Csepegtető öntözés' },
      { label: 'Időszak', value: 'Április – Augusztus' },
      { label: 'Mérések', value: '3 alkalom', sub: '6 mérési pont' },
    ],
  },
  {
    badge: 'Site 01',
    title: 'Szentkirály, processing tomato',
    lead: 'Processing tomato, two tillage types: combination-cultivated and spaded plots.',
    mapTitle: 'Szentkirály · tomato field',
    facts: [
      { label: 'Soil', value: 'Meadow chernozem' },
      { label: 'Crop', value: 'Processing tomato', sub: '1.4 ha per treatment' },
      { label: 'Irrigation', value: 'Drip irrigation' },
      { label: 'Period', value: 'April – August' },
      { label: 'Measurements', value: '3 rounds', sub: '6 measuring points' },
    ],
  },
)

const ICONS = [Layers, Leaf, Droplets, Calendar, Gauge]
const YEARS = TOMATO.seasons.map((s) => s.year)
const FIELDS = [szentkiralyTomatoField]

/** Helyszín adatok of the Szentkirály tomato chapter (ticket 033). Source: Drive "VD-paradicsom-2026-kész" */
export default function SzentkiralyTomatoInfoPage() {
  const t = TEXT[useLocale()]
  const site = useResearchData(TOMATO)
  const season = site.seasons[site.seasons.length - 1]
  const facts: Fact[] = t.facts.map((f, i) => ({ icon: ICONS[i], ...f }))

  return (
    <SiteInfoLayout
      crop="tomato"
      badge={t.badge}
      season={<SeasonOnly years={YEARS} />}
      title={t.title}
      lead={t.lead}
      facts={facts}
      factsKey={season.year}
      map={<FieldMapCard site="szentkiraly" title={t.mapTitle} fields={FIELDS} pin={SZK_TOMATO_PIN} />}
    />
  )
}
