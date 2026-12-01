// What is measured, where and how (Kutatás › Módszertan).
// Source: Drive "Ásógép-2026" spreadsheets, re-read 2026-11-02:
// HalasiErnő-Vöröshagyma-MK-2026, VD-paradicsom-2026, Lakitelek ásógépes kísérlet 1-7-2026,
// MikrobioMeter-2025-2026. The 2025 entries come from `data.ts`.

import { lakitelekSoil2026, lakitelekSoilLife } from './seasons'

export interface MeasuredProperty {
  name: string
  /** What the number tells, in one line */
  what: string
  unit: string
  /** Where on / in the soil */
  how: string
  /** Part of `how` that links to the instrument's maker */
  link?: { text: string; href: string }
}

/** Recorded at every measuring point (GPS, WGS 84) on every measuring day; plus the field-level samples */
export const MEASURED_PROPERTIES: MeasuredProperty[] = [
  {
    name: 'Tömörödöttség',
    what: 'Milyen mélyen maradt optimálisan laza a talaj (20 bar ellenállásig)',
    unit: 'cm',
    how: 'penetrométer, pontonként 3 szúrás átlaga',
  },
  {
    name: 'Térfogattömeg',
    what: 'Mennyire tömörödött a talaj; kisebb tömeg = lazább szerkezet',
    unit: 'g/cm³',
    how: '10–15 cm-ig, pontonként 3 henger átlaga',
  },
  {
    name: 'Humusz',
    what: 'A talaj szervesanyag-tartalma',
    unit: 'm/m%',
    how: 'átlagmintából, Tyurin-módszerrel',
  },
  {
    name: 'Talajhőmérséklet',
    what: 'Mennyire melegszik fel a talaj',
    unit: '°C',
    how: 'két mélységben (hagyma: 3 és 10 cm, a többi kultúra: 10 és 20 cm)',
  },
  {
    name: 'Víztelítettség (VWC)',
    what: 'Mennyi vizet tart meg a talaj a pórusokban',
    unit: 'V/V%',
    how: 'pontonként 2 mélységben',
  },
  {
    name: 'Oldott sótartalom',
    what: 'A talajoldat sótartalma',
    unit: 'g/l',
    how: 'pontonként 2 mélységben',
  },
  {
    name: 'Fejlődés',
    what: 'Hogyan fejlődik a növény',
    unit: 'cm, db, mm',
    how: 'levél, fej, hajtás és gyökér mérése',
  },
  {
    name: 'Talajélet',
    what: 'Mennyi élő mikroba van a talajban (az élő biomassza széntartalma)',
    unit: 'µg\u00a0C/g',
    how: 'MicroBIOMETER, átlagmintából, 3 párhuzamos minta',
    link: { text: 'MicroBIOMETER', href: 'https://microbiometer.com/' },
  },
]

/**
 * Measuring points and measuring days per season. 2026: spreadsheet rows. 2025: the thesis (ch. 3.2.2–3.2.4):
 * Kecskemét 5 GPS points in the trial; Szentkirály 5 on the spaded part, on the control strip a new spot each time.
 */
export const POINTS_BY_YEAR = [
  {
    year: 2025,
    fields: [
      { field: 'Szentkirály, hagymatábla', points: '5 ásógépes mérési pont, a kontroll sávban alkalmanként más pont', days: 4, span: 'március – június' },
      { field: 'Kecskemét-Borbás, paradicsomtábla', points: '5 mérési pont', days: 2, span: 'május – június' },
      { field: 'Lakitelek', points: '7 parcella × 5 mérési pont', days: 3, span: 'május – augusztus' },
    ],
  },
  {
    year: 2026,
    fields: [
      { field: 'Szentkirály, hagymatábla', points: '10 mérési pont', days: 4, span: 'március – június' },
      { field: 'Szentkirály, paradicsomtábla', points: '6 mérési pont', days: 3, span: 'április – július' },
      { field: 'Lakitelek', points: '7 parcella × 5 mérési pont', days: 3, span: 'április – július' },
    ],
  },
]

/** MicroBIOMETER: one worked example, from the spreadsheet's summary row */
const exampleIndex = lakitelekSoilLife.samples.findIndex((s) => s.iso === '2026-04-10')
const exampleValues = lakitelekSoilLife.parcels.map((p) => p.values[exampleIndex])
export const MICROBIOMETER_EXAMPLE = {
  place: 'Lakitelek',
  when: '2026 április',
  parcels: exampleValues.length,
  /** µg C/g, the 7 parcels' mean */
  carbon: exampleValues.reduce((a, b) => a + b, 0) / exampleValues.length,
  /** % of the living carbon from fungi / bacteria ("Összátlag" row, F % / B %) */
  fungi: 44.2,
  bacteria: 55.8,
}

/** Sampling rounds of the soil-life test */
export const MICROBIOMETER_ROUNDS = [
  { year: 2025, when: '2025 május' },
  { year: 2025, when: '2025 szeptember' },
  { year: 2026, when: '2026 április' },
  { year: 2026, when: '2026 július–augusztus' },
]

/** Bulk density: the sampling steps, photographed at Lakitelek on 2026-04-06 (Drive "Képek-Univ-Lakitelek") */
export interface BulkDensityStep {
  title: string
  text: string
  /** File stem under BULK_DENSITY_IMAGE_DIR; `-wide` (3:2) and `-square` (1:1) exist. The lab step has none. */
  image?: string
  alt: string
}

export const BULK_DENSITY_IMAGE_DIR = '/images/kutatás_pics/Lakitelek/terfogattomeg'

export const BULK_DENSITY_STEPS: BulkDensityStep[] = [
  {
    title: 'Szelvény',
    text: '10–15 cm mélyre ásunk, ahol a talaj tömörödni kezd.',
    image: 'terfogattomeg-1-asas',
    alt: 'Kis szelvény a gabonatáblában, az aljára állított acélhenger',
  },
  {
    title: 'Henger',
    text: 'A 100 cm³-es, két végén nyitott acélhengert függőlegesen a szelvény aljába nyomjuk, amíg a pereme egy szintbe kerül a talajjal.',
    image: 'terfogattomeg-2-beveres',
    alt: 'A henger a szelvény aljába nyomva, csak a pereme látszik',
  },
  {
    title: 'Kiemelés',
    text: 'Körülássuk, és a talajjal együtt egyben emeljük ki. A kilógó talajt a peremnél levágjuk, így pontosan 100 cm³ marad benne.',
    image: 'terfogattomeg-3-kiemeles',
    alt: 'A henger mellől kiásott talaj, a henger kiemelés előtt',
  },
  {
    title: 'Lezárás',
    text: 'Mindkét végére kupak kerül, rá a mérési pont jele, és mehet a laborba.',
    image: 'terfogattomeg-4-lezaras',
    alt: 'A két végén lezárt henger a szelvény szélén, a szelvény alján a helye',
  },
  {
    title: 'Labor',
    text: '105 °C-on kiszárítjuk és lemérjük. A száraz tömeg osztva 100 cm³-rel: ez a térfogattömeg.',
    alt: 'Szárítás és mérés a laborban',
  },
]

/** The worked example: Lakitelek, the sampling day of the photos (ÁPR. eleje), mean of the parcels */
const bdApril = lakitelekSoil2026.bulkDensity.parcels.map((p) => p.values[0])
const bdMean = Math.round((bdApril.reduce((a, b) => a + b, 0) / bdApril.length) * 100) / 100
export const BULK_DENSITY_EXAMPLE = {
  place: 'Lakitelek',
  when: '2026 április eleje',
  parcels: bdApril.length,
  /** g/cm³, rounded to 2 decimals */
  value: bdMean,
  /** grams of dry soil in the 100 cm³ cylinder */
  grams: Math.round(bdMean * 100),
  photoDate: '2026. április 6.',
}
