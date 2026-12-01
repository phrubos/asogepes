import { useState, useEffect, useRef, useCallback, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react'
import Image from 'next/image'
import styles from './PhotoViewer.module.css'
import BeforeAfterSlider from '../BeforeAfterSlider/BeforeAfterSlider'
import ThermalOverlays from '../ThermalOverlays/ThermalOverlays'
import type { ThermalOverlayData as ThermalOverlay } from '../ThermalOverlays/ThermalOverlays'
import SoilLoader from '@/components/ui/SoilLoader'
import { FormattedText } from './FormattedText'
import { PhotoLegend, type PhotoLegendData } from './PhotoLegend'
import PhotoCredit from '@/components/ui/PhotoCredit/PhotoCredit'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { bilingual } from '@/lib/i18n/config'

const TEXT = bilingual(
    { loading: 'Betöltés...', close: 'Bezárás', details: 'Fotó részletei', prev: 'Előző kép', next: 'Következő kép', zoomOut: 'Kicsinyítés', zoomIn: 'Nagyítás', reset: 'Eredeti méret' },
    { loading: 'Loading...', close: 'Close', details: 'Photo details', prev: 'Previous image', next: 'Next image', zoomOut: 'Zoom out', zoomIn: 'Zoom in', reset: 'Original size' },
)

interface PhotoViewerModalProps {
    isOpen: boolean
    onClose: () => void
    currentImage: {
        src: string
        alt: string
        title?: string
        credit?: string
        description: string
        type?: 'image' | 'comparison'
        leftSrc?: string
        rightSrc?: string
        leftLabel?: string
        rightLabel?: string
        altLeft?: string
        altRight?: string
        leftDescription?: string
        rightDescription?: string
        overlays?: ThermalOverlay
        leftOverlays?: ThermalOverlay
        watermark?: {
            lines: string[]
        }
        initialSliderPosition?: number
        legend?: PhotoLegendData
        /** only the [[marked]] parts of the description are gold */
        markedOnly?: boolean
        /** drawn content in place of the photo (e.g. a photo with an SVG layer); calls onLoad when its image is in */
        content?: (onLoad: () => void) => ReactNode
    }
    currentIndex: number
    totalItems: number
    onNext: () => void
    onPrev: () => void
}

export function PhotoViewerModal({
    isOpen,
    onClose,
    currentImage,
    currentIndex,
    totalItems,
    onNext,
    onPrev
}: PhotoViewerModalProps) {
    const t = TEXT[useLocale()]
    const [mounted, setMounted] = useState(false)
    const [zoom, setZoom] = useState(1)
    const [sliderPos, setSliderPos] = useState(50)
    /** the slide whose images are in; loading is derived from it, so no reset can get lost between fast clicks */
    const [loadedSlide, setLoadedSlide] = useState<string | null>(null)
    /** width / height of the single photo: its box fills the area in this ratio, so small files are not shown small */
    const [ratio, setRatio] = useState(4 / 3)

    const slideKey = `${currentIndex}-${currentImage.src}`
    const isLoading = loadedSlide !== slideKey
    const handleLoadComplete = () => setLoadedSlide(slideKey)

    useEffect(() => {
        console.log('PhotoViewerModal mounted')
        setMounted(true)
        return () => setMounted(false)
    }, [])

    const closeRef = useRef<HTMLButtonElement>(null)
    // keyboard users land on the close button (the opener gets the focus back on close)
    useEffect(() => {
        if (isOpen && mounted) closeRef.current?.focus()
    }, [isOpen, mounted])

    const imageAreaRef = useRef<HTMLDivElement>(null)
    const [position, setPosition] = useState({ x: 0, y: 0 })
    const [isDragging, setIsDragging] = useState(false)
    const dragStart = useRef({ x: 0, y: 0 })
    const positionStart = useRef({ x: 0, y: 0 })

    const isComparison = currentImage.type === 'comparison'

    // Reset zoom and position on image change
    useEffect(() => {
        setZoom(1)
        setPosition({ x: 0, y: 0 })
    }, [currentIndex])

    // Lock body AND html scroll properly
    useEffect(() => {
        if (isOpen) {
            const originalStyle = window.getComputedStyle(document.body).overflow
            document.body.style.overflow = 'hidden'
            document.documentElement.style.overflow = 'hidden' // Lock root as well

            return () => {
                document.body.style.overflow = originalStyle
                document.documentElement.style.overflow = ''
            }
        }
    }, [isOpen])

    // Native Wheel Handler replacement
    const handleWheel = useCallback((e: React.WheelEvent) => {
        // e.preventDefault() is handled by body overflow: hidden
        e.stopPropagation()
        console.log('[PhotoViewerModal] Wheel Event:', { deltaY: e.deltaY, currentZoom: zoom })

        const delta = e.deltaY > 0 ? -0.1 : 0.1
        setZoom(prev => Math.max(0.5, Math.min(4, prev + delta)))
    }, [zoom]) // Added zoom dependency for logging current state

    /* 
    // Removed native listener effect to avoid binding issues
    useEffect(() => { ... }, [isOpen]) 
    */


    // Escape key handler
    useEffect(() => {
        if (!isOpen) return

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose()
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)


    }, [isOpen, onClose])

    // Reset position when zoom changes
    useEffect(() => {
        setPosition({ x: 0, y: 0 })
    }, [zoom])

    // Mouse event handlers for drag-to-pan
    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        if (zoom <= 1) return
        e.preventDefault()
        setIsDragging(true)
        dragStart.current = { x: e.clientX, y: e.clientY }
        positionStart.current = { ...position }
    }, [zoom, position])

    const handleMouseMove = useCallback((e: React.MouseEvent) => {
        if (!isDragging || zoom <= 1) return
        e.preventDefault()

        const deltaX = e.clientX - dragStart.current.x
        const deltaY = e.clientY - dragStart.current.y

        // Calculate constraints based on zoom
        const containerWidth = imageAreaRef.current?.clientWidth || 800
        const containerHeight = imageAreaRef.current?.clientHeight || 600
        const maxX = (containerWidth * (zoom - 1)) / 2
        const maxY = (containerHeight * (zoom - 1)) / 2

        // Apply new position with constraints
        const newX = Math.max(-maxX, Math.min(maxX, positionStart.current.x + deltaX))
        const newY = Math.max(-maxY, Math.min(maxY, positionStart.current.y + deltaY))

        setPosition({ x: newX, y: newY })
    }, [isDragging, zoom])

    const handleMouseUp = useCallback(() => {
        setIsDragging(false)
    }, [])

    const handleMouseLeave = useCallback(() => {
        setIsDragging(false)
    }, [])

    const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.5, 4))
    const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.5, 0.5))
    const handleReset = () => setZoom(1)

    if (!isOpen || !mounted) return null

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className={styles.modalOverlay}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                >
                    <motion.div
                        className={styles.modalContent}
                        role="dialog"
                        aria-modal="true"
                        aria-label={currentImage.title || currentImage.alt}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div
                            ref={imageAreaRef}
                            className={styles.modalImageArea}
                            onWheel={handleWheel}
                        >
                            {/* Zoom Wrapper handles clipping */}
                            <div className={styles.zoomWrapper}>
                                <motion.div
                                    key={slideKey}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.3 }}
                                    style={{
                                        transform: `scale(${zoom}) translate(${position.x / zoom}px, ${position.y / zoom}px)`,
                                        cursor: zoom > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default',
                                        transition: isDragging ? 'none' : 'transform 0.1s ease-out',
                                        userSelect: 'none',
                                        pointerEvents: 'auto',
                                        position: 'relative',
                                        width: '100%',
                                        height: '100%',
                                        containerType: 'size',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                    onMouseDown={handleMouseDown}
                                    onMouseMove={handleMouseMove}
                                    onMouseUp={handleMouseUp}
                                    onMouseLeave={handleMouseLeave}
                                >
                                    {/* Loading Indicator Overlay */}
                                    <AnimatePresence>
                                        {isLoading && (
                                            <motion.div
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                transition={{ duration: 0.3 }}
                                                style={{
                                                    position: 'absolute',
                                                    inset: 0,
                                                    zIndex: 50,
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    gap: '1rem',
                                                    backgroundColor: '#1A1612', // Slightly dark background
                                                }}
                                            >
                                                <SoilLoader size="md" />
                                                <p style={{
                                                    fontSize: '0.9rem',
                                                    color: 'rgba(240, 245, 240, 0.6)',
                                                    letterSpacing: '0.05em',
                                                    fontWeight: 500,
                                                }}>
                                                    {t.loading}
                                                </p>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {currentImage.content ? (
                                        currentImage.content(handleLoadComplete)
                                    ) : isComparison && currentImage.leftSrc && currentImage.rightSrc ? (
                                        <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                                            <BeforeAfterSlider
                                                leftImage={currentImage.leftSrc}
                                                rightImage={currentImage.rightSrc}
                                                objectFit="contain"
                                                watermark={currentImage.watermark}
                                                altLeft={currentImage.altLeft || currentImage.alt}
                                                altRight={currentImage.altRight || currentImage.alt}
                                                leftLabel={currentImage.leftLabel}
                                                rightLabel={currentImage.rightLabel}
                                                overlays={currentImage.overlays}
                                                leftOverlays={currentImage.leftOverlays}
                                                onSliderChange={setSliderPos}
                                                initialSliderPosition={currentImage.initialSliderPosition}
                                                onLoad={handleLoadComplete}
                                                interactionEnabled={true}
                                                zoom={zoom}
                                            />
                                        </div>
                                    ) : (
                                        <div className={styles.modalPhoto} style={{ '--ratio': ratio } as CSSProperties}>
                                            <Image
                                                src={currentImage.src}
                                                alt={currentImage.alt}
                                                width={1600}
                                                height={1200}
                                                className={styles.modalImage}
                                                priority
                                                draggable={false}
                                                sizes="100vw"
                                                onLoad={(e) => {
                                                    const { naturalWidth: w, naturalHeight: h } = e.currentTarget
                                                    if (w && h) setRatio(w / h)
                                                    handleLoadComplete()
                                                }}
                                                onError={handleLoadComplete}
                                            />
                                            {currentImage.overlays && (
                                                <ThermalOverlays overlays={currentImage.overlays} />
                                            )}
                                            {currentImage.watermark && (
                                                <div className={styles.watermark}>
                                                    {currentImage.watermark.lines.map((line, idx) => (
                                                        <span key={idx} className={styles.watermarkLine}>{line}</span>
                                                    ))}
                                                </div>
                                            )}
                                            {currentImage.leftLabel && (
                                                <div className={`${styles.label} ${styles.labelLeft}`}>{currentImage.leftLabel}</div>
                                            )}
                                            {currentImage.rightLabel && (
                                                <div className={`${styles.label} ${styles.labelRight}`}>{currentImage.rightLabel}</div>
                                            )}
                                        </div>
                                    )}
                                </motion.div>
                            </div>

                            {/* The same control bar as under the preview: pager left, zoom right (desktop) */}
                            <div className={styles.controlBar} data-single={totalItems > 1 ? undefined : ''} onWheel={(e) => e.stopPropagation()}>
                                {totalItems > 1 && (
                                    <div className={styles.pager}>
                                        <button type="button" className={styles.barButton} onClick={onPrev} aria-label={t.prev}>
                                            <ChevronLeft size={20} aria-hidden="true" />
                                        </button>
                                        <span className={styles.count} aria-live="polite">
                                            {currentIndex + 1}<span className={styles.countTotal}> / {totalItems}</span>
                                        </span>
                                        <button type="button" className={styles.barButton} onClick={onNext} aria-label={t.next}>
                                            <ChevronRight size={20} aria-hidden="true" />
                                        </button>
                                    </div>
                                )}
                                {currentImage.credit && <span className={styles.barDate}>{currentImage.credit.replace(/^[^,]*, /, '')}</span>}
                                <div className={styles.zoomControls}>
                                    <button type="button" className={styles.barButton} onClick={handleZoomOut} aria-label={t.zoomOut} disabled={zoom <= 0.5}>
                                        <ZoomOut size={18} aria-hidden="true" />
                                    </button>
                                    <span className={styles.zoomLevel}>{Math.round(zoom * 100)}%</span>
                                    <button type="button" className={styles.barButton} onClick={handleZoomIn} aria-label={t.zoomIn} disabled={zoom >= 4}>
                                        <ZoomIn size={18} aria-hidden="true" />
                                    </button>
                                    <button type="button" className={styles.barButton} onClick={handleReset} aria-label={t.reset}>
                                        <RotateCcw size={18} aria-hidden="true" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Info Panel (Right) */}
                        <div className={styles.modalInfoPanel}>
                            <button ref={closeRef} className={styles.closeButton} onClick={onClose} aria-label={t.close}>
                                <X size={24} />
                            </button>

                            <div className={styles.modalHeader}>
                                <h2 className={styles.modalTitle}>{currentImage.title || t.details}</h2>
                            </div>
                            <div className={styles.modalDescription}>
                                <FormattedText
                                    markedOnly={currentImage.markedOnly}
                                    text={currentImage.type === 'comparison' && currentImage.leftDescription && currentImage.rightDescription
                                        ? (sliderPos >= 50 ? currentImage.leftDescription : currentImage.rightDescription)
                                        : currentImage.description}
                                />
                                <PhotoLegend legend={currentImage.legend} />
                                {currentImage.credit && <PhotoCredit>{currentImage.credit}</PhotoCredit>}
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body
    )
}
