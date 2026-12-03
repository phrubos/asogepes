'use client'

import { useRef, useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { CITATION, citationLead, citationText, dot } from '@/lib/citation'
import { bilingual } from '@/lib/i18n/config'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import styles from './ResearchCitation.module.css'

const TEXT = bilingual(
  {
    title: 'Javasolt hivatkozás',
    copy: 'Másolás',
    copied: 'Kimásolva',
    select: 'Jelölje ki a szöveget',
  },
  {
    title: 'Suggested citation',
    copy: 'Copy',
    copied: 'Copied',
    select: 'Select the text',
  },
)

/** End of /kutatas: how to cite the research, on a gold-edged card like the Tovább card under it (variant A, client 2026-12-03) */
export default function ResearchCitation() {
  const locale = useLocale()
  const t = TEXT[locale]
  const c = CITATION
  const textRef = useRef<HTMLParagraphElement>(null)
  const [state, setState] = useState<'idle' | 'copied' | 'select'>('idle')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(citationText(locale))
      setState('copied')
    } catch {
      // no clipboard (old browser, blocked): select the text so it can be copied by hand
      const range = document.createRange()
      if (textRef.current) range.selectNodeContents(textRef.current)
      window.getSelection()?.removeAllRanges()
      window.getSelection()?.addRange(range)
      setState('select')
    }
    window.setTimeout(() => setState('idle'), 2000)
  }

  return (
    <aside className={styles.wrap} aria-labelledby="research-citation-title">
      <div className={styles.card}>
        <h2 id="research-citation-title" className={styles.title}>{t.title}</h2>
        <p ref={textRef} className={styles.cite}>
          {citationLead(locale)} <i>{c.title[locale]}.</i> {dot(c.publisher[locale])}{' '}
          <a href={c.url[locale]} className={styles.link}>{c.url[locale]}</a>
        </p>
        <button type="button" className={styles.copy} onClick={copy}>
          {state === 'copied' ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          <span aria-live="polite">{state === 'copied' ? t.copied : state === 'select' ? t.select : t.copy}</span>
        </button>
      </div>
    </aside>
  )
}
