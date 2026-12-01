import styles from './ProblemNew.module.css'

/** Block heading of /problema, the same three levels as /technologia and /kutatas: a short gold badge,
 *  the big Fraunces title, a one-sentence lead (expert review, 2026-11-30). `as` = h3 for a subsection. */
export default function SectionTitle({ badge, title, lead, block, as: Tag = 'h2' }: {
    badge: string
    title: string
    lead?: string
    /** Scroll target this heading belongs to (ScrollLayout centres heading + [data-scroll-end] on a click) */
    block?: string
    as?: 'h2' | 'h3'
}) {
    return (
        <header data-scroll-head={block} className={`${styles.sectionHead} ${Tag === 'h3' ? styles.sectionHeadSub : ''}`}>
            <span className={styles.pillBadge}>{badge}</span>
            <Tag className={styles.sectionHeadTitle}>{title}</Tag>
            {lead && <p className={styles.blockSubtitle}>{lead}</p>}
        </header>
    )
}
