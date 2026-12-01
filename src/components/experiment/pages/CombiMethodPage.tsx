'use client'

import { useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Thermometer } from 'lucide-react'
import ImageLightbox from '@/components/ui/ImageLightbox/ImageLightbox'
import styles from './SzentkirályTimelinePage.module.css'
import own from './MethodologyBlocks.module.css'
import { useLocale } from '@/lib/i18n/LocaleProvider'

const T = {
  hu: {
    badge: 'Módszertan',
    enlarge: 'Nagyítás',
    title: 'Hőmérséklet, víztelítettség, oldott só',
    alt: 'A COMBI 5000 műszer a kofferben, előtte kézben a MULTI szonda',
    text: 'Mindhármat a hordozható COMBI 5000 műszerrel mértük: a MULTI szondát a talajba szúrjuk, és ezzel az egy szondával olvassuk le a három értéket. Pontonként 2 mélységben mértünk.',
    pins: ['A műszer kijelzőjén leolvassuk az értéket', 'A MULTI szonda, ezt szúrjuk a talajba'],
    units: [['Talajhőmérséklet', '°C'], ['Víztelítettség', 'V/V%'], ['Oldott só', 'g/l']],
  },
  en: {
    badge: 'Methodology',
    enlarge: 'Enlarge',
    title: 'Temperature, water content, dissolved salt',
    alt: 'The COMBI 5000 meter in its case, with the MULTI probe held in front of it',
    text: 'All three were measured with the portable COMBI 5000 meter: the MULTI probe is pushed into the soil, and the three values are read with this single probe. We measured at 2 depths per point.',
    pins: ['The value is read on the display of the meter', 'The MULTI probe, pushed into the soil'],
    units: [['Soil temperature', '°C'], ['Water content', 'V/V%'], ['Dissolved salt', 'g/l']],
  },
}

const PHOTO = '/images/kutatás_pics/modszertan/combi-5000.webp'

/** Where the numbers sit on the photo (% of the frame, which has the photo's own 7:6 ratio) */
const PINS = [
  { left: '84%', top: '16%' },
  { left: '30%', top: '68%' },
]

/** Módszertan: the COMBI 5000 meter, one probe for three values */
export default function CombiMethodPage() {
  const t = T[useLocale() === 'en' ? 'en' : 'hu']
  const [zoomed, setZoomed] = useState(false)
  return (
    <div className={`${styles.timelinePage} ${own.page}`}>
      <motion.div className={styles.header} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className={styles.headerBadge}>
          <Thermometer size={12} />
          <span>{t.badge}</span>
        </div>
        <h3 className={styles.headerTitle}>{t.title}</h3>
      </motion.div>

      <div className={own.combi}>
        <figure className={own.combiPhoto}>
          <button type="button" className={own.zoomButton} aria-label={`${t.enlarge}: ${t.alt}`} onClick={() => setZoomed(true)}>
            <Image src={PHOTO} alt={t.alt} fill sizes="(max-width: 1024px) 100vw, 620px" />
          </button>
          {PINS.map((p, i) => (
            <span key={i} className={own.pin} style={p} aria-hidden="true">
              {i + 1}
            </span>
          ))}
        </figure>
        <div className={own.text}>
          <p className={own.body}>{t.text}</p>
          <ol className={own.pinList}>
            {t.pins.map((p, i) => (
              <li key={p}>
                <span className={own.pin} aria-hidden="true">{i + 1}</span>
                {p}
              </li>
            ))}
          </ol>
          <dl className={own.units}>
            {t.units.map(([name, unit]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd className={own.unit}>{unit}</dd>
              </div>
            ))}
          </dl>
          <a className={`${own.metaLink} ${own.makerLink}`} href="https://www.stepsystems.de" target="_blank" rel="noopener noreferrer">
            www.stepsystems.de
          </a>
        </div>
        <ImageLightbox isOpen={zoomed} onClose={() => setZoomed(false)} src={PHOTO} alt={t.alt} />
      </div>
    </div>
  )
}
