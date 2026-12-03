'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { bilingual } from '@/lib/i18n/config'
import { useDisclosureTrigger } from '@/hooks/useDisclosureTrigger'
import styles from './DeveloperCredit.module.css'

/** The site's developer (ticket 037) */
const DEVELOPER = {
  name: { hu: 'Hrubos Péter', en: 'Péter Hrubos' },
  // joined only in the browser, so the address is not in the server HTML for scrapers
  emailParts: ['peter.hrubos.szte', 'gmail.com'] as const,
  linkedin: 'https://www.linkedin.com/in/hrubospeter/',
}

const TEXT = bilingual(
  { label: 'Web és design:', contact: 'Kapcsolat a fejlesztővel', newTab: 'új lapon' },
  { label: 'Web & design:', contact: 'Contact the developer', newTab: 'opens in a new tab' },
)

/** The mouse may cross the gap between the name and the line above it without the link vanishing */
const CLOSE_DELAY = 200

/**
 * Colophon line at the end of the footer's © row (ticket 037, canvas R3 "Horizontvonal"), set like
 * the © text itself. Mouse hover, tap, Enter or Space draws a gold stretch along the row's rule
 * towards the name and lifts the e-mail above the rule. No box: only the rule that was already there.
 * Desktop: the rule and the link place themselves against the © row (`.legal`, position: relative);
 * phones: they stack above the name in the flow.
 */
export default function DeveloperCredit() {
  const locale = useLocale()
  const t = TEXT[locale]
  const name = DEVELOPER.name[locale]
  const linksId = useId()
  const wrapRef = useRef<HTMLDivElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout>>()
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState<string | null>(null)

  const show = () => {
    clearTimeout(closeTimer.current)
    setOpen(true)
  }
  const hide = () => {
    clearTimeout(closeTimer.current)
    setOpen(false)
  }
  const { trigger } = useDisclosureTrigger({ isOpen: open, onOpen: show, onClose: hide })

  useEffect(() => {
    setEmail(DEVELOPER.emailParts.join('@'))
    return () => clearTimeout(closeTimer.current)
  }, [])

  // opened by tap or keyboard: a tap elsewhere or Esc closes it
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) hide()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') hide()
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div
      ref={wrapRef}
      className={styles.credit}
      data-open={open || undefined}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') show()
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'mouse') return
        clearTimeout(closeTimer.current)
        closeTimer.current = setTimeout(() => setOpen(false), CLOSE_DELAY)
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) hide()
      }}
    >
      <button type="button" className={styles.trigger} aria-controls={linksId} {...trigger}>
        {t.label}&nbsp;<span className={styles.name}>{name}</span>
      </button>

      {/* the gold stretch drawn along the © row's rule */}
      <span className={styles.rule} aria-hidden="true" />

      <div id={linksId} className={styles.links} role="group" aria-label={t.contact}>
        <div className={styles.linksInner}>
          {email && (
            <a href={`mailto:${email}`} className={styles.link}>
              {email}
            </a>
          )}
          {/* text, not a logo: the line stays one typeface, and LinkedIn's blue stays out of the palette */}
          <span className={styles.sep} aria-hidden="true">·</span>
          <a href={DEVELOPER.linkedin} target="_blank" rel="noopener noreferrer" className={styles.link}>
            LinkedIn&nbsp;<span aria-hidden="true">↗</span>
            <span className="sr-only"> ({t.newTab})</span>
          </a>
        </div>
      </div>
    </div>
  )
}
