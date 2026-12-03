/**
 * How to cite the research (the "Javasolt hivatkozás" card at the end of /kutatas).
 * One place for the authors, title and address, so the card and the Zenodo upload say the same.
 * Swap `url` for the final domain or the DOI link once there is one.
 */
export const CITATION = {
  authors: ['Huvely A.', 'Kis P.', 'Hrubos P.'],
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

/** "Huvely A., Kis P., Hrubos P. (2025–2026): Title. Publisher. URL" */
export function citationText(locale: 'hu' | 'en') {
  const c = CITATION
  return `${c.authors.join(', ')} (${c.year}): ${c.title[locale]}. ${dot(c.publisher[locale])} ${c.url[locale]}`
}
