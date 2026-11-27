'use client'

import { useEffect, useRef, type ReactNode, type TouchEvent } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import styles from './Story.module.css'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { bilingual } from '@/lib/i18n/config'

const TEXT = bilingual(
  { back: 'Vissza', again: 'Elölről', next: 'Tovább', swipe: 'Lapozni oldalra húzással is lehet', of: (s: number, n: number) => `${s}. lépés / ${n}` },
  { back: 'Back', again: 'Start again', next: 'Next', swipe: 'You can also swipe sideways', of: (s: number, n: number) => `Step ${s} of ${n}` },
)

/** Height of the sticky MobileSectionBar (shared/ScrollLayout) plus a little air */
const STICKY_TOP = 56 + 12
/** A swipe: at least this far sideways, and clearly more sideways than up or down */
const SWIPE_MIN = 50

export interface Chapter {
  title: string
  body: string
}

interface StoryProps {
  /** Names the stepper for screen readers */
  label: string
  chapters: Chapter[]
  /** 1-based */
  step: number
  onStep: (step: number) => void
  /** The chart; it shows what the current chapter talks about */
  stage: ReactNode
  /** Under the chart: picker, legend, source note */
  footer?: ReactNode
  className?: string
}

/**
 * A chart told in steps: a row of numbered step buttons on top (the done ones gold, the title on hover and
 * focus), under it only the open chapter, the chart on the right, Vissza / Tovább at the bottom left.
 * The left column stays shorter than the chart, so the buttons do not move from step to step
 * (client 2026-11-27, variant A: https://claude.ai/artifact/FQd5NegJ77L8ur254dLepE; the full title list
 * pushed Tovább below the screen). The reader steps; nothing runs by itself.
 * Phones: the current chapter, the chart, then the buttons; a sideways swipe steps too, and after a
 * step the block scrolls back into view if the chapter text has gone above the sticky bar.
 */
export default function Story({ label, chapters, step, onStep, stage, footer, className = '' }: StoryProps) {
  const t = TEXT[useLocale()]
  const n = chapters.length
  const last = step === n
  const rootRef = useRef<HTMLDivElement>(null)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const stepped = useRef(false)
  const compact = useMediaQuery('(max-width: 1024px)')
  const reduced = useReducedMotion()

  const go = (s: number) => {
    stepped.current = true
    onStep(s)
  }

  // After a step on a phone: keep the chapter text in view (the buttons sit under the chart)
  useEffect(() => {
    if (!stepped.current) return
    stepped.current = false
    const root = rootRef.current
    if (!compact || !root) return
    const top = root.getBoundingClientRect().top
    if (top < STICKY_TOP) window.scrollBy({ top: top - STICKY_TOP, behavior: reduced ? 'auto' : 'smooth' })
  }, [step, compact, reduced])

  const onTouchStart = (e: TouchEvent) => {
    touchStart.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null
  }
  const onTouchEnd = (e: TouchEvent) => {
    const start = touchStart.current
    touchStart.current = null
    if (!start) return
    const dx = e.changedTouches[0].clientX - start.x
    const dy = e.changedTouches[0].clientY - start.y
    if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) < 1.5 * Math.abs(dy)) return
    if (dx < 0 && step < n) go(step + 1)
    else if (dx > 0 && step > 1) go(step - 1)
  }

  return (
    <div
      ref={rootRef}
      className={`${styles.story} ${className}`}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onTouchCancel={() => { touchStart.current = null }}
    >
      <ol className={styles.steps} aria-label={label}>
        {chapters.map((c, i) => {
          const on = i + 1 === step
          const done = i + 1 < step
          return (
            <li key={c.title}>
              <button
                type="button"
                className={`${styles.step} ${on ? styles.stepOn : done ? styles.stepDone : ''}`}
                aria-current={on ? 'step' : undefined}
                aria-label={`${i + 1}. ${c.title}`}
                onClick={() => go(i + 1)}
              >
                {i + 1}
                <span className={styles.stepTip} aria-hidden="true">{c.title}</span>
              </button>
            </li>
          )
        })}
      </ol>

      <div className={styles.open} aria-live="polite">
        <span className={styles.openKicker}>{t.of(step, n)}</span>
        <h4 className={styles.openTitle}>{chapters[step - 1].title}</h4>
        <p key={step} className={styles.body}>
          {chapters[step - 1].body}
        </p>
      </div>

      <div className={styles.stage}>
        {stage}
        {footer}
      </div>

      <div className={styles.nav}>
        <button type="button" className={styles.prev} onClick={() => go(step - 1)} disabled={step === 1}>
          <ChevronLeft size={16} aria-hidden="true" />
          {t.back}
        </button>
        <span className={styles.count}>
          {step} / {n}
        </span>
        <button type="button" className={styles.next} onClick={() => go(last ? 1 : step + 1)}>
          {last ? t.again : t.next}
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>

      <p className={styles.swipeHint} aria-hidden="true">
        {t.swipe}
      </p>
    </div>
  )
}
