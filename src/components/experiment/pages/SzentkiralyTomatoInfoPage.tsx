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
    title: 'Szentkirály (paradicsom)',
    lead: 'Ipari paradicsom alatt 2 művelési típus egymás mellett: kombinátorozott és ásógépezett parcella, 2,3 km-re a hagymatáblától.',
    mapTitle: 'Szentkirály · paradicsomtábla',
    facts: [
      { label: 'Talaj', value: 'Réti csernozjom', sub: 'mint a hagymatáblán' },
      { label: 'Kultúra', value: 'Ipari paradicsom', sub: 'két 1,4 ha-os tábla' },
      { label: 'Öntözés', value: 'Csepegtető öntözés' },
      { label: 'Időszak', value: 'Április – Augusztus' },
      { label: 'Mérések', value: '3 alkalom', sub: 'penetrométerrel, 6 mérési pont' },
    ],
  },
  {
    badge: 'Site 01',
    title: 'Szentkirály (tomato)',
    lead: 'Under processing tomato, 2 tillage types side by side: a combination-cultivated and a spaded plot, 2.3 km from the onion field.',
    mapTitle: 'Szentkirály · tomato field',
    facts: [
      { label: 'Soil', value: 'Meadow chernozem', sub: 'as on the onion field' },
      { label: 'Crop', value: 'Processing tomato', sub: 'two 1.4 ha fields' },
      { label: 'Irrigation', value: 'Drip irrigation' },
      { label: 'Period', value: 'April – August' },
      { label: 'Measurements', value: '3 rounds', sub: 'with a penetrometer, 6 measuring points' },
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
