'use client'

import { Fragment, useMemo, type CSSProperties, type ReactElement, type ReactNode } from 'react'
import RevealBlock from '@/components/shared/RevealBlock'
import { SeasonContext, SeasonProvider } from './SeasonContext'
import styles from './SiteBlocks.module.css'

export interface SiteBlock {
  id: string
  component: ReactElement
  /** the seasons this block has */
  years: number[]
  /**
   * The block has its own ÉV switch (Helyszín adatok: two years of facts make no sense one under the
   * other); the value is the URL param that keeps the choice. Without it, every season is shown, one
   * under the other.
   */
  toggle?: string
  /** one block across all its seasons (Lakitelek Talajélet: one timeline), it reads no season */
  once?: boolean
  /** the block's height on phones, the placeholder size while it is not rendered yet */
  phoneHeight?: number
}

/** One season of a block: it states its own year and offers no "másik év" (the other year is right there) */
function PinnedSeason({ year, children }: { year: number; children: ReactNode }) {
  const value = useMemo(() => ({ year, years: [year], setYear: () => {}, siteYears: [year] }), [year])
  return <SeasonContext.Provider value={value}>{children}</SeasonContext.Provider>
}

/**
 * The blocks of one chapter (ticket 033): nothing is filtered by year. A block with an ÉV switch shows one
 * season at a time, the switch changes that block only; any other block with two seasons shows both, one
 * under the other (each copy states its year), parted by a hairline. `${id}-${year}` is each copy's
 * anchor for the rail.
 */
export default function SiteBlocks({ blocks, sectionClass }: { blocks: SiteBlock[]; sectionClass: string }) {
  return (
    <>
      {blocks.map((b) => {
        const style = b.phoneHeight ? ({ '--phone-h': `${b.phoneHeight}px` } as CSSProperties) : undefined
        return (
          <RevealBlock key={b.id} id={b.id} className={sectionClass} style={style}>
            {b.once ? (
              b.component
            ) : b.toggle ? (
              <SeasonProvider years={b.years} param={b.toggle}>{b.component}</SeasonProvider>
            ) : b.years.length === 1 ? (
              <PinnedSeason year={b.years[0]}>{b.component}</PinnedSeason>
            ) : (
              b.years.map((y, i) => (
                <Fragment key={y}>
                  {i > 0 && <hr className={styles.divider} />}
                  <div id={`${b.id}-${y}`} className={styles.part}>
                    <PinnedSeason year={y}>{b.component}</PinnedSeason>
                  </div>
                </Fragment>
              ))
            )}
          </RevealBlock>
        )
      })}
    </>
  )
}
