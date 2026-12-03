'use client'

import { useRef, useState, type CSSProperties } from 'react'
import Image from 'next/image'
import { motion, useInView } from 'framer-motion'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { Microscope } from 'lucide-react'
import ImageLightbox from '@/components/ui/ImageLightbox/ImageLightbox'
import { MICROBIOMETER_EXAMPLE as EX, MICROBIOMETER_ROUNDS } from '@/lib/methodology'
import { lakitelekSoilLife } from '@/lib/seasons'
import styles from './SzentkirályTimelinePage.module.css'
import own from './MethodologyBlocks.module.css'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { useResearchData } from '@/lib/i18n/useResearchData'

const hu = (v: number, d = 0) => v.toFixed(d).replace('.', ',')

/** Módszertan: how soil life is measured (MicroBIOMETER), with one worked example */
export default function SoilLifeMethodPage() {
  const [zoomed, setZoomed] = useState<number | null>(null)
  const splitRef = useRef<HTMLDivElement>(null)
  const seen = useInView(splitRef, { once: true, margin: '-50px' })
  const reduced = useReducedMotion()
  const en = useLocale() === 'en'
  const ex = useResearchData(EX)
  const rounds = useResearchData(MICROBIOMETER_ROUNDS)
  const life = useResearchData(lakitelekSoilLife)
  const pct = (v: number, d = 0) => (en ? `${v.toFixed(d)}%` : `${hu(v, d)} %`)
  const photos = [
    {
      src: '/images/kutatás_pics/modszertan/microbiometer.webp',
      ratio: 1146 / 831,
      alt: en ? 'The MicroBIOMETER kit: whisk, tubes and test cards in its case' : 'A MicroBIOMETER készlet: keverő, kémcsövek és tesztkártyák a kofferben',
      caption: en ? 'The kit' : 'A készlet',
    },
    {
      src: '/images/kutatás_pics/modszertan/microbiometer-keveres.webp',
      ratio: 1,
      alt: en ? 'The whisk of the MicroBIOMETER at work, standing in the tube with the soil sample' : 'A MicroBIOMETER keverője működés közben, a talajmintát tartalmazó kémcsőben',
      caption: en ? 'Mixing the sample' : 'A minta keverése',
    },
  ]
  return (
    <div className={`${styles.timelinePage} ${own.page}`}>
      <motion.div className={styles.header} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className={styles.headerBadge}>
          <Microscope size={12} />
          <span>{en ? 'Methodology' : 'Módszertan'}</span>
        </div>
        <h3 className={styles.headerTitle}>{en ? 'Measuring soil biological activity' : 'A talajélet aktivitásának mérése'}</h3>
      </motion.div>

      <div className={own.lifeGrid}>
        <div className={own.text}>
          <p className={own.body}>
            {en
              ? 'The MicroBIOMETER rapid test measures the carbon held in the microorganisms living in the soil ("living carbon"), in micrograms of carbon per gram of soil (µg\u00a0C/g), and shows how much of it is fungal and bacterial carbon. We measured 3 replicate samples per plot or field and report their mean.'
              : 'A MicroBIOMETER gyorsteszt a talajban élő mikroorganizmusok széntartalmát méri („élő szén”), mikrogramm szén/gramm talaj (µg\u00a0C/g) egységben, és megmutatja, mennyi ebből a gomba és a baktérium eredetű szén. Parcellánként, táblánként 3 párhuzamos mintát mértünk, és ezek átlagát közöljük.'}
          </p>
          <p className={own.takeaway}>{en ? 'More living carbon = livelier soil life.' : 'Több élő szén = élénkebb talajélet.'}</p>
          <a className={`${own.metaLink} ${own.makerLink}`} href="https://microbiometer.com" target="_blank" rel="noopener noreferrer">
            www.microbiometer.com
          </a>
        </div>

        <div className={own.kit}>
          {photos.map((p, i) => (
            // each frame has its photo's own shape, both the same height: nothing of the case is cut off
            <figure key={p.src} className={own.kitPhoto} style={{ '--ratio': p.ratio } as CSSProperties}>
              <button
                type="button"
                className={own.zoomButton}
                aria-label={`${en ? 'Enlarge' : 'Nagyítás'}: ${p.alt}`}
                onClick={() => setZoomed(i)}
              >
                <Image src={p.src} alt={p.alt} fill sizes="(max-width: 1024px) 60vw, 320px" />
              </button>
              <figcaption className={own.kitCaption}>
                {p.caption}
              </figcaption>
            </figure>
          ))}
        </div>
        <ImageLightbox
          isOpen={zoomed !== null}
          onClose={() => setZoomed(null)}
          src={photos[zoomed ?? 0].src}
          alt={photos[zoomed ?? 0].alt}
          images={photos}
          initialIndex={zoomed ?? 0}
        />

        <div className={own.rounds}>
          <span className={own.fieldsLabel}>{en ? 'Sampling rounds' : 'Mintavételek'}</span>
          <ol className={own.roundList}>
            {rounds.map((r, i) => (
              <li key={r.when} className={i > 0 && rounds[i - 1].year !== r.year ? own.roundNewYear : undefined}>
                <span className={own.roundWhen}>{r.when}</span>
              </li>
            ))}
          </ol>
        </div>

        <figure className={own.example}>
          <span className={own.exampleTag}>{en ? 'Example' : 'Példa'}</span>
          <span className={own.exampleValue}>
            {en ? ex.carbon.toFixed(0) : hu(ex.carbon)} <small>{life.unit}</small>
          </span>
          <span className={own.exampleWhat}>{en ? 'microbial biomass carbon' : 'élő mikrobiális szén'}</span>
          {/* the gold fungi share grows from the left once in view, like the bars of the charts; the labels follow */}
          <div ref={splitRef} className={own.split2} role="img" aria-label={en ? `Fungi ${pct(ex.fungi)}, bacteria ${pct(ex.bacteria)}` : `Gomba ${hu(ex.fungi)} %, baktérium ${hu(ex.bacteria)} %`}>
            <span className={own.fungi} style={{ flexBasis: `${EX.fungi}%` }}>
              <motion.span
                className={own.fungiFill}
                initial={reduced ? false : { scaleX: 0 }}
                animate={seen || reduced ? { scaleX: 1 } : { scaleX: 0 }}
                transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              />
              <motion.span className={own.splitLabel} initial={reduced ? false : { opacity: 0 }} animate={seen || reduced ? { opacity: 1 } : { opacity: 0 }} transition={{ duration: 0.4, delay: 0.7 }}>
                {en ? 'Fungi' : 'Gomba'} {pct(Math.round(ex.fungi))}
              </motion.span>
            </span>
            <span className={own.bacteria} style={{ flexBasis: `${EX.bacteria}%` }}>
              <motion.span className={own.splitLabel} initial={reduced ? false : { opacity: 0 }} animate={seen || reduced ? { opacity: 1 } : { opacity: 0 }} transition={{ duration: 0.4, delay: 0.8 }}>
                {en ? 'Bacteria' : 'Baktérium'} {pct(Math.round(ex.bacteria))}
              </motion.span>
            </span>
          </div>
          <figcaption className={own.exampleCaption}>
            {ex.place}, {ex.when}, {en ? `mean of the ${ex.parcels} plots` : `a ${ex.parcels} parcella átlaga`}
          </figcaption>
        </figure>
      </div>
    </div>
  )
}
