import { useState, type PointerEvent } from 'react'
import styles from './Story.module.css'

/** A point's value, shown in a small box above it (callout look) */
export interface Tip {
  x: number
  y: number
  main: string
  sub?: string
  grey?: boolean
}

/**
 * Tooltips for unlabeled chart points: mouse hover, tap (toggle) and, when `focusable`, keyboard focus.
 * Points that already carry their value as text get no tooltip.
 */
export function usePointTip() {
  const [tip, setTip] = useState<Tip | null>(null)
  const same = (a: Tip | null, b: Tip) => !!a && a.x === b.x && a.y === b.y
  const bind = (t: Tip, focusable = false) => ({
    onPointerEnter: (e: PointerEvent) => e.pointerType === 'mouse' && setTip(t),
    onPointerLeave: (e: PointerEvent) => e.pointerType === 'mouse' && setTip(null),
    onClick: () => setTip((cur) => (same(cur, t) ? null : t)),
    ...(focusable
      ? { tabIndex: 0, role: 'img', 'aria-label': t.sub ? `${t.sub}: ${t.main}` : t.main, onFocus: () => setTip(t), onBlur: () => setTip(null) }
      : {}),
  })
  return { tip, setTip, bind }
}

/** An invisible, larger hit area over a point (the drawn dots are too small to hit) */
export function PointHit({ x, y, fs, r, ...rest }: { x: number; y: number; fs: number; r?: number } & ReturnType<ReturnType<typeof usePointTip>['bind']>) {
  return <circle cx={x} cy={y} r={r ?? fs * 1.3} className={styles.tipHit} {...rest} />
}

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi)

/** Draw it last in the SVG so it sits over the marks */
export function PointTipBox({ tip, fs, w, h }: { tip: Tip | null; fs: number; w: number; h: number }) {
  if (!tip) return null
  const mainSize = fs * 1.15
  const subSize = fs * 0.95  // 12 px or more on a 360 px screen, as Callout
  const pad = fs * 0.6
  const boxW = Math.max(tip.main.length * mainSize * 0.62, (tip.sub?.length ?? 0) * subSize * 0.54) + pad * 2
  const boxH = pad * 2 + mainSize + (tip.sub ? subSize * 1.25 : 0)
  const gap = fs * 1.1
  const bx = clamp(tip.x - boxW / 2, 2, w - boxW - 2)
  // above the point; below it when there is no room
  const by = tip.y - gap - boxH >= 2 ? tip.y - gap - boxH : Math.min(tip.y + gap, h - boxH - 2)
  return (
    <g key={`${tip.x}-${tip.y}`} className={`${styles.tip} ${tip.grey ? styles.calloutGrey : ''}`} aria-hidden="true">
      <circle cx={tip.x} cy={tip.y} r={fs * 0.75} className={styles.tipRing} />
      <rect x={bx} y={by} width={boxW} height={boxH} rx={fs * 0.5} className={styles.calloutBox} />
      <text x={bx + pad} y={by + pad + mainSize * 0.8} fontSize={mainSize} className={styles.calloutMain}>
        {tip.main}
      </text>
      {tip.sub && (
        <text x={bx + pad} y={by + pad + mainSize + subSize * 1.05} fontSize={subSize} className={styles.calloutSub}>
          {tip.sub}
        </text>
      )}
    </g>
  )
}
