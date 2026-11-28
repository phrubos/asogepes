'use client'

import styles from './ThermalOverlays.module.css'
import { ArrowLeft, ArrowRight, ArrowDown } from 'lucide-react'

/** Marks drawn over a photo (PhotoViewer, its modal and BeforeAfterSlider share this type). x/y/width/height are % of the image. */
export interface ThermalOverlayData {
    /** Colour scale. Numbers with a unit (°C), or `minLabel`/`maxLabel` text when the export has no temperature values. */
    scale?: {
        min?: number
        max?: number
        unit?: string
        minLabel?: string
        maxLabel?: string
        gradient?: string
        position?: 'left' | 'right'
        right?: number // px from the edge (BeforeAfterSlider)
    }
    points?: {
        x: number // percentage
        y: number // percentage
        label: string
        value: string
        hideRing?: boolean
        alwaysVisible?: boolean
    }[]
    lines?: {
        y: number
        label?: string
        xStart?: number
        xEnd?: number
        color?: string
        alwaysVisible?: boolean
        hasArrows?: boolean
        /** thin, faint line (e.g. plot borders) instead of the 3px marker line */
        subtle?: boolean
    }[]
    arrows?: {
        x: number
        y: number
        direction: 'left' | 'right' | 'down' | 'none'
        label?: string
        subLabel?: string
        alwaysVisible?: boolean
    }[]
    rects?: {
        x: number
        y: number
        width: number
        height: number
        borderColor?: string
        /** caption at the frame's top-left corner (BeforeAfterSlider) */
        label?: string
        dashed?: boolean
    }[]
    textLabels?: {
        x: number
        y: number
        text: string
        fontSize?: string
        color?: string
        fontWeight?: string | number
        rotation?: number
        /** gold = spading-related plot number, muted = conventional tillage (BeforeAfterSlider) */
        tone?: 'gold' | 'muted'
    }[]
    verticalLines?: {
        x: number
        label?: string
        style?: 'dashed' | 'solid'
        alwaysVisible?: boolean
        /** thin, faint line (e.g. plot borders) instead of the 3px marker line */
        subtle?: boolean
    }[]
}

/** Text at one end of the colour scale: the label if given, else value + unit. */
export function scaleEnd(scale: NonNullable<ThermalOverlayData['scale']>, end: 'min' | 'max'): string {
    const label = end === 'min' ? scale.minLabel : scale.maxLabel
    return label ?? `${scale[end] ?? ''}${scale.unit ?? ''}`
}

interface ThermalOverlaysProps {
    overlays: ThermalOverlayData
}

export default function ThermalOverlays({ overlays }: ThermalOverlaysProps) {
    if (!overlays) return null

    return (
        <div className={styles.overlayContainer}>
            {/* Points */}
            {overlays.points?.map((point, idx) => (
                <div
                    key={idx}
                    className={styles.thermalPoint}
                    style={{ left: `${point.x}%`, top: `${point.y}%` }}
                >
                    {!point.hideRing && (
                        <div className={styles.pointRing}>
                            <span className={styles.pointInnerLabel}>{point.label}</span>
                        </div>
                    )}
                    {point.value && (
                        <div className={`${styles.pointLabel} ${point.x > 78 ? styles.pointLabelEnd : point.x < 22 ? styles.pointLabelStart : ''}`}>
                            <span className={styles.pointValue}>{point.value}</span>
                        </div>
                    )}
                </div>
            ))}

            {/* Lines */}
            {overlays.lines?.map((line, idx) => (
                <div
                    key={`line-${idx}`}
                    className={styles.overlayLine}
                    style={{
                        top: `${line.y}%`,
                        left: line.xStart !== undefined ? `${line.xStart}%` : 0,
                        width: line.xEnd !== undefined && line.xStart !== undefined
                            ? `${line.xEnd - line.xStart}%`
                            : (line.xEnd !== undefined ? `${line.xEnd}%` : '100%'),
                        borderColor: line.color || 'rgba(255, 255, 255, 1)'
                    }}
                >
                    {line.label && <span className={styles.overlayLineLabel}>{line.label}</span>}
                </div>
            ))}

            {/* Vertical Lines */}
            {overlays.verticalLines?.map((line, idx) => (
                <div
                    key={`vline-${idx}`}
                    className={`${styles.overlayVerticalLine} ${line.style === 'solid' ? styles.solid : styles.dashed}`}
                    style={{ left: `${line.x}%` }}
                >
                    {line.label && <span className={styles.overlayVerticalLineLabel}>{line.label}</span>}
                </div>
            ))}

            {/* Scale */}
            {overlays.scale && (
                <div
                    className={styles.thermalScale}
                    style={{
                        right: overlays.scale.position === 'left' ? 'auto' : '20px',
                        left: overlays.scale.position === 'left' ? '20px' : 'auto'
                    }}
                >
                    <div className={styles.scaleMax}>
                        <span className={styles.scaleValue}>{scaleEnd(overlays.scale, 'max')}</span>
                        <div className={styles.scaleMarker} />
                    </div>
                    <div
                        className={styles.scaleBar}
                        style={overlays.scale.gradient ? { background: overlays.scale.gradient } : undefined}
                    />
                    <div className={styles.scaleMin}>
                        <span className={styles.scaleValue}>{scaleEnd(overlays.scale, 'min')}</span>
                        <div className={styles.scaleMarker} />
                    </div>
                </div>
            )}

            {/* Arrows */}
            {overlays.arrows?.map((arrow, idx) => (
                <div
                    key={`arrow-${idx}`}
                    className={`
                        ${styles.overlayArrow} 
                        ${arrow.direction === 'left' ? styles.arrowLeft : ''}
                        ${arrow.direction === 'right' ? styles.arrowRight : ''}
                        ${arrow.direction === 'down' ? styles.arrowDown : ''}
                        ${arrow.direction === 'none' ? styles.arrowNone : ''}
                    `}
                    style={{ left: `${arrow.x}%`, top: `${arrow.y}%` }}
                >
                    {arrow.direction === 'none' ? (
                        <div className={styles.arrowLabelGroupNone}>
                            {arrow.label && <span className={styles.arrowLabel}>{arrow.label}</span>}
                            {arrow.subLabel && <span className={styles.arrowSubLabel}>{arrow.subLabel}</span>}
                        </div>
                    ) : arrow.direction !== 'down' ? (
                        <>
                            <div className={styles.arrowLabelGroup}>
                                <span className={styles.arrowLabel}>{arrow.label}</span>
                                {arrow.subLabel && <span className={styles.arrowSubLabel}>{arrow.subLabel}</span>}
                            </div>
                            {arrow.direction === 'left' ? <ArrowLeft size={24} /> : <ArrowRight size={24} />}
                        </>
                    ) : (
                        <>
                            <ArrowDown size={32} />
                            {(arrow.label || arrow.subLabel) && (
                                <div className={styles.arrowLabelGroupDown}>
                                    {arrow.label && <span className={styles.arrowLabel}>{arrow.label}</span>}
                                    {arrow.subLabel && <span className={styles.arrowSubLabel}>{arrow.subLabel}</span>}
                                </div>
                            )}
                        </>
                    )}
                </div>
            ))}

            {/* Rects (e.g. for tractor box) */}
            {overlays.rects?.map((rect, idx) => (
                <div
                    key={`rect-${idx}`}
                    className={styles.overlayRect}
                    style={{
                        left: `${rect.x}%`,
                        top: `${rect.y}%`,
                        width: `${rect.width}%`,
                        height: `${rect.height}%`,
                        borderColor: rect.borderColor || 'white'
                    }}
                />
            ))}

            {/* Custom Text Labels (e.g. big T) */}
            {overlays.textLabels?.map((label, idx) => (
                <div
                    key={`text-${idx}`}
                    className={styles.overlayTextLabel}
                    style={{
                        left: `${label.x}%`,
                        top: `${label.y}%`,
                        fontSize: label.fontSize || '24px',
                        color: label.color || 'white',
                        fontWeight: label.fontWeight || 'bold',
                        transform: label.rotation ? `translate(-50%, -50%) rotate(${label.rotation}deg)` : 'translate(-50%, -50%)'
                    }}
                >
                    {label.text}
                </div>
            ))}
        </div>
    )
}
