import styles from './PhotoViewer.module.css'

/** Key to the marks on a photo (e.g. plot numbers: gold = spading-related tillage, muted = conventional). */
export interface PhotoLegendData {
    note?: string
    items: { mark: string; text: string; tone?: 'gold' | 'muted' }[]
}

export function PhotoLegend({ legend }: { legend?: PhotoLegendData }) {
    if (!legend?.items.length) return null
    return (
        <div className={styles.legend}>
            {legend.note && <p className={styles.legendNote}>{legend.note}</p>}
            <ul className={styles.legendList}>
                {legend.items.map((it) => (
                    <li key={it.mark} className={styles.legendItem}>
                        <span className={`${styles.legendMark} ${it.tone === 'muted' ? styles.legendMarkMuted : styles.legendMarkGold}`}>
                            {it.mark}
                        </span>
                        <span>{it.text}</span>
                    </li>
                ))}
            </ul>
        </div>
    )
}
