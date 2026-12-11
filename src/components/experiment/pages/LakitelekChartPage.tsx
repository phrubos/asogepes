'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import { createPortal } from 'react-dom'
import dynamic from 'next/dynamic'
import { motion, AnimatePresence } from 'framer-motion'
import { Maximize2, X, TrendingUp, Layers, Play } from 'lucide-react'
import { lakitelekSeasons, formatCm } from '@/lib/seasons'
import { BadgeIcon } from '../CropIcon'
import { useSeason } from '../season/SeasonContext'
import { SeasonLabel } from '../season/SeasonOnly'
import { monthName } from '@/lib/months'
import styles from './LakitelekChartPage.module.css'
import { ZONE_CSS, zoneOf } from '../looseZones'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { bilingual } from '@/lib/i18n/config'
import { useResearchData } from '@/lib/i18n/useResearchData'
import { useModalFocus } from '@/hooks/useModalFocus'

const TEXT = bilingual(
  {
    summary: 'Eredmények összefoglalása',
    depth: 'Optimálisan laza réteg, cm',
    key: 'Színjelölés',
    table: 'táblázat',
    compare: '7 művelési kombináció összehasonlítása',
    fullscreen: 'Teljes képernyő',
    load: '3D modell betöltése',
    loadTitle: '3D Modell Betöltése',
    interactive: 'Interaktív vizualizáció',
    detailed: 'Részletes elemzés és összehasonlítás',
    loose: 'Optimálisan laza réteg:',
    best: 'Legnagyobb hatékonyság',
    hide: 'Eredmények elrejtése',
    show: 'Eredmények mutatása',
    close: 'Bezárás',
  },
  {
    summary: 'Summary of results',
    depth: 'Optimally loose layer, cm',
    key: 'Colour key',
    table: 'table',
    compare: 'Comparison of 7 tillage combinations',
    fullscreen: 'Full screen',
    load: 'Load the 3D model',
    loadTitle: 'Load the 3D model',
    interactive: 'Interactive visualisation',
    detailed: 'Detailed analysis and comparison',
    loose: 'Optimally loose layer:',
    best: 'Most effective',
    hide: 'Hide results',
    show: 'Show results',
    close: 'Close',
  },
)

const FieldChart3DCanvas = dynamic(() => import('../FieldChart3DCanvas'), { ssr: false })

export default function LakitelekChartPage() {
  const locale = useLocale()
  const t = TEXT[locale]
  const { year } = useSeason()
  const lk = useResearchData(lakitelekSeasons)
  const season = lk.seasons.find((s) => s.year === year) ?? lk.seasons[lk.seasons.length - 1]
  const parcels = season.parcels
  // memoised: a new object on every render (e.g. a tooltip opening) rebuilt the 3D scene and restarted its intro
  const conclusions = useMemo(() => ({ summary: season.summary, bestResults: season.bestResults }), [season])
  // machine models are known for 2025 only (both years show the same values table, client 2026-11-27)
  const showMachines = season.year === 2025
  const [isChartFullscreen, setIsChartFullscreen] = useState(false)
  const [isChartLoaded, setIsChartLoaded] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const fullscreenRef = useRef<HTMLDivElement>(null)
  const fullscreenCloseRef = useRef<HTMLButtonElement>(null)
  // keyboard: focus lands on Close, Tab stays in the fullscreen view, the Fullscreen button gets it back
  useModalFocus(fullscreenRef, isChartFullscreen, fullscreenCloseRef)

  const isBestResult = (num: string) => conclusions?.bestResults.includes(num)

  // Auto-load chart on fullscreen
  useEffect(() => {
    if (isChartFullscreen && !isChartLoaded) {
      setIsChartLoaded(true)
    }
  }, [isChartFullscreen, isChartLoaded])

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isChartFullscreen) {
        setIsChartFullscreen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isChartFullscreen])

  // Toggle fullscreen
  const toggleFullscreen = () => {
    setIsChartFullscreen(!isChartFullscreen)
    // Reset sidebar state when entering/exiting
    if (!isChartFullscreen) setShowResults(false)
  }

  // Common Results Panel Content (reusable)
  const ResultsContent = () => (
    <div className={styles.resultsPanel}>
      <div className={styles.resultsPanelHeader}>
        <div className={styles.resultsTitleGroup}>
          <TrendingUp size={16} className={styles.resultsIcon} />
          <h4>{t.summary}</h4>
        </div>
      </div>

      {/* scrolls inside the desktop panel, so it takes keyboard focus */}
      <div
        className={styles.resultsTableWrapper}
        tabIndex={0}
        role="region"
        aria-label={`${t.summary} – ${t.table}, ${season.year}`}
      >
        <div className={styles.seasonNote}>
          <p>{season.summary}</p>
        </div>
        <div className={styles.valuesHead} aria-hidden="true">
          <span className={styles.valuesHeadLabel}>{t.depth}</span>
          <div className={styles.resultValues}>
            {season.dates.map((d, i) => (
              <span key={i} className={styles.valuesHeadCell}>
                {/* phones: "Augusztus" is wider than the 40px column, so the first three letters */}
                <span className={styles.monthFull}>{monthName(d, locale)}</span>
                <span className={styles.monthShort}>{monthName(d, locale).slice(0, 3)}.</span>
              </span>
            ))}
          </div>
        </div>
        <div className={styles.resultsTable}>
          {parcels.map((parcel) => {
            const isBest = isBestResult(parcel.num)
            return (
              <motion.div
                key={parcel.num}
                className={`${styles.resultRow} ${isBest ? styles.resultRowBest : ''} ${styles.resultRowCompact}`}
                // the table arrives as one block; Framer animates only opacity, the hover nudge is CSS's
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.15 }}
              >
                <div className={styles.resultLeft}>
                  <span className={`${styles.resultNum} ${isBest ? styles.resultNumBest : ''}`}>
                    {parcel.num}
                    {isBest && <sup className={styles.bestGridStar}>★</sup>}
                  </span>
                  <div className={styles.resultInfo}>
                    <span className={`${styles.resultTreatment} ${styles.resultTreatmentWrap}`}>{parcel.treatment}</span>
                  </div>
                </div>
                <div
                  className={styles.resultValues}
                  aria-label={season.dates.map((_, i) => `${formatCm(parcel.values[i], locale)} cm`).join(', ')}
                >
                  {/* a small dot in the cylinder's colour (<= 10 red, 10–25 yellow, > 25 cm green); the figure stays neutral */}
                  {parcel.values.map((v, i) => (
                    <span key={i} className={styles.resultValue}>
                      <span className={styles.zoneDot} style={{ background: ZONE_CSS[zoneOf(v)] }} aria-hidden="true" />
                      {formatCm(v, locale)}
                    </span>
                  ))}
                </div>
              </motion.div>
            )
          })}
        </div>
        <ul className={styles.zoneKey} aria-label={t.key}>
          {(['red', 'yellow', 'green'] as const).map((z) => (
            <li key={z}>
              <span className={styles.zoneSwatch} style={{ background: ZONE_CSS[z] }} />
              {z === 'red' ? '≤ 10 cm' : z === 'yellow' ? '10–25 cm' : '> 25 cm'}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )



  return (
    <>
      <div ref={containerRef} className={styles.container}>
        {/* Header */}
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className={styles.headerLeft}>
            <div className={styles.badgeRow}>
              <div className={styles.headerBadge}>
                <BadgeIcon crop={year === 2025 ? 'tomato' : 'rye'} pin={10} />
                <span>Lakitelek</span>
              </div>
              <SeasonLabel crop={year === 2025 ? 'tomato' : 'rye'} switchAt="lakitelek-info" />
            </div>
            <div className={styles.titleGroup}>
              <h3 className={styles.headerTitle}>{season.title} · {season.info.crop.toLowerCase()}</h3>
              <span className={styles.headerSubtitle}>{t.compare}</span>
            </div>
          </div>

          <motion.button
            className={styles.fullscreenButton}
            onClick={toggleFullscreen}
            whileTap={{ scale: 0.97 }}
            title={t.fullscreen}
          >
            <Maximize2 size={18} />
            <span>{t.fullscreen}</span>
          </motion.button>
        </motion.div>

        {/* Embedded Content */}
        {!isChartFullscreen && (
          <div className={styles.mainContent}>
            <motion.div className={styles.visualizationArea} data-loaded={isChartLoaded || undefined}>
              <div className={styles.vizCanvas}>
                <AnimatePresence mode="wait">
                  {!isChartLoaded ? (
                    <motion.div
                      key="placeholder"
                      className={styles.customPlaceholder}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0.5 } }}
                    >
                      <div className={styles.fakeChartBlur} />
                      <div className={styles.playButtonContainer}>
                        <motion.button
                          className={styles.playButton}
                          onClick={() => setIsChartLoaded(true)}
                          aria-label={t.load}
                          whileTap={{ scale: 0.97 }}
                        >
                          <Play size={40} className={styles.playIcon} fill="currentColor" />
                        </motion.button>
                        <motion.div
                          className={styles.playLabel}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.2 }}
                        >
                          <span className={styles.playLabelTitle}>{t.loadTitle}</span>
                          <span className={styles.playLabelSubtitle}>{t.interactive}</span>
                        </motion.div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="chart"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 1 }}
                      style={{ width: '100%', height: '100%' }}
                    >
                      <FieldChart3DCanvas key={season.year} parcels={parcels} conclusions={conclusions} monthLabels={season.chartLabels} showMachines={showMachines} year={season.year} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            <div className={styles.sidePanel}>
              {/* Keyed wrapper: the values fade in when the season changes, not on every re-render */}
              <div key={season.year} className={styles.seasonFade}>
                {/* called, not <ResultsContent />: an inline component type remounts on every render and drops focus */}
                {ResultsContent()}
              </div>
              {/* Conclusion hidden in embedded view per user request */}
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Portal */}
      {isChartFullscreen && createPortal(
        <div className={styles.fullscreenOverlay}>
          <div className={styles.backdropBlur} onClick={toggleFullscreen} />
          <motion.div
            ref={fullscreenRef}
            className={styles.fullscreenContainer}
            role="dialog"
            aria-modal="true"
            aria-label={`Lakitelek – ${t.detailed}`}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <div className={styles.fullscreenHeader}>
              <div className={styles.fullscreenHeaderLeft}>
                <div className={styles.fullscreenTitleGroup}>
                  <h3 className={styles.fullscreenTitle}>Lakitelek</h3>
                  <span className={styles.fullscreenSubtitle}>{t.detailed}</span>
                </div>
              </div>

              {/* Legend: centred on wide screens, its own row under the title when the window is narrower */}
              <div className={styles.fullscreenLegend}>
                <span className={styles.fullscreenLegendLabel}>{t.loose}</span>
                {/* same colours as the cylinders in FieldChart3DCanvas */}
                {([['#d0563f', '≤ 10 cm'], ['#e2b93b', '10–25 cm'], ['#74ad5c', '> 25 cm']] as const).map(([color, text]) => (
                  <span key={text} className={styles.fullscreenLegendItem}>
                    <span className={styles.fullscreenLegendSwatch} style={{ background: color }} />
                    {text}
                  </span>
                ))}
                {season.bestResults.length > 0 && (
                  <span className={`${styles.fullscreenLegendItem} ${styles.fullscreenLegendBest}`}>
                    <span className={styles.fullscreenLegendStar}>★</span>
                    {t.best}
                  </span>
                )}
              </div>
              <div className={styles.fullscreenActions}>
                <motion.button
                  className={styles.actionButton}
                  onClick={() => setShowResults(!showResults)}
                  whileTap={{ scale: 0.97 }}
                >
                  <Layers size={18} />
                  <span>{showResults ? t.hide : t.show}</span>
                </motion.button>
                <button ref={fullscreenCloseRef} className={styles.closeButton} onClick={toggleFullscreen} aria-label={t.close}>
                  <X size={24} />
                </button>
              </div>
            </div>

            <div className={styles.fullscreenContent}>
              <div className={styles.fullscreenVisualization}>
                <div className={styles.vizCanvas}>
                  <FieldChart3DCanvas
                    key={season.year}
                    parcels={parcels}
                    conclusions={conclusions}
                    monthLabels={season.chartLabels}
                    showMachines={showMachines}
                    year={season.year}
                    isFullscreen={true}
                  />
                </div>
              </div>

              <AnimatePresence>
                {showResults && (
                  <motion.div
                    className={styles.fullscreenSidePanel}
                    initial={{ x: 420, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 420, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  >
                    <div key={season.year} className={styles.seasonFade}>
                      {/* called, not <ResultsContent />: an inline component type remounts on every render and drops focus */}
                      {ResultsContent()}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>,
        document.body
      )}
    </>
  )
}
