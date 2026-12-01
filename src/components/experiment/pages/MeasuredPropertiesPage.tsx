'use client'

import { motion } from 'framer-motion'
import { ClipboardList } from 'lucide-react'
import { MEASURED_PROPERTIES, POINTS_BY_YEAR, type MeasuredProperty } from '@/lib/methodology'
import styles from './SzentkirályTimelinePage.module.css'
import own from './MethodologyBlocks.module.css'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { useResearchData } from '@/lib/i18n/useResearchData'

/** The card's method line; the instrument's name links to its maker */
function How({ how, link }: Pick<MeasuredProperty, 'how' | 'link'>) {
  if (!link || !how.includes(link.text)) return <>{how}</>
  const [before, after] = how.split(link.text)
  return (
    <>
      {before}
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={own.metaLink}>
        {link.text}
      </a>
      {after}
    </>
  )
}

/** Módszertan: what is recorded at a measuring point, and in which seasons */
export default function MeasuredPropertiesPage() {
  const en = useLocale() === 'en'
  const props = useResearchData(MEASURED_PROPERTIES)
  const points = useResearchData(POINTS_BY_YEAR)
  return (
    <div className={`${styles.timelinePage} ${own.page}`}>
      <motion.div className={styles.header} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className={styles.headerBadge}>
          <ClipboardList size={12} />
          <span>{en ? 'Methodology' : 'Módszertan'}</span>
        </div>
        <h2 className={styles.headerTitle}>{en ? 'What we measured in the fields' : 'Mit mértünk a táblákon'}</h2>
        <p className={own.lead}>
          {en
            ? 'The measuring points are fixed by GPS coordinates, so we measured in the same place on every measuring day.'
            : 'A mérési pontok GPS-koordinátával vannak kijelölve, így minden mérésnapon ugyanott mértünk.'}
        </p>
      </motion.div>

      <ul className={own.grid} aria-label={en ? 'Measured parameters' : 'Mért paraméterek'}>
        {props.map((p) => (
          <li key={p.name} className={own.card}>
            {/* no 25 / 26 year marks (client, 2026-11-27) */}
            <span className={own.cardName}>{p.name}</span>
            <span className={own.cardWhat}>{p.what}</span>
            <span className={own.cardMeta}>
              <span className={own.unit}>{p.unit}</span> · <How how={p.how} link={p.link} />
            </span>
          </li>
        ))}
      </ul>

      <div className={own.fields}>
        {points.map((y) => (
          <div key={y.year} className={own.fieldYear}>
            <span className={own.fieldsLabel}>{en ? `In ${y.year}` : `${y.year}-${y.year === 2025 ? 'ben' : 'ban'}`}</span>
            <ul className={own.fieldList}>
              {y.fields.map((f) => (
                <li key={f.field}>
                  <strong>{f.field}:</strong> {f.points}, {f.days} {en ? 'measuring days' : 'mérésnap'} ({f.span})
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
