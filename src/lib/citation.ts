/**
 * How to cite the research (the "Javasolt hivatkozás" card at the end of /kutatas).
 * One place for the authors, title and address, so the card and the Zenodo upload say the same.
 * Swap `url` for the final domain or the DOI link once there is one.
 */
export const CITATION = {
  /** surname, initial */
  authors: [['Huvely', 'A.'], ['Kis', 'P.'], ['Hrubos', 'P.']],
  /** the research runs from 2025 on */
  year: '2025–2026',
  title: {
    hu: 'IMANTS ásógépek talajszerkezetre gyakorolt hatása és üzemi tartamkísérletek értékelése',
    en: 'Effects of IMANTS spading machines on soil structure and evaluation of long-term on-farm trials',
  },
  publisher: {
    hu: 'Neumann János Egyetem – Agroskill Kft.',
    en: 'John von Neumann University – Agroskill Kft.',
  },
  url: {
    hu: 'https://neumann-agroskill.vercel.app/kutatas',
    en: 'https://neumann-agroskill.vercel.app/en/research',
  },
} as const

/** a full stop, unless the text already ends with one ("Kft.") */
export const dot = (s: string) => (s.endsWith('.') ? s : s + '.')

/**
 * Authors and year, in each language's custom:
 * hu "Huvely A., Kis P., Hrubos P. (2025–2026):"; en (APA) "Huvely, A., Kis, P., & Hrubos, P. (2025–2026)."
 */
export function citationLead(locale: 'hu' | 'en') {
  const a = CITATION.authors
  if (locale === 'hu') return `${a.map(([s, i]) => `${s} ${i}`).join(', ')} (${CITATION.year}):`
  const names = a.map(([s, i]) => `${s}, ${i}`)
  return `${names.slice(0, -1).join(', ')}, & ${names[names.length - 1]} (${CITATION.year}).`
}

/** the whole citation as plain text (the copy button) */
export function citationText(locale: 'hu' | 'en') {
  const c = CITATION
  return `${citationLead(locale)} ${c.title[locale]}. ${dot(c.publisher[locale])} ${c.url[locale]}`
}
