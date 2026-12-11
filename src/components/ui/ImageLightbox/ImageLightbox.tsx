'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { X, ZoomIn, ZoomOut, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react'
import styles from './ImageLightbox.module.css'
import { useLocale } from '@/lib/i18n/LocaleProvider'
import { bilingual } from '@/lib/i18n/config'
import { useModalFocus } from '@/hooks/useModalFocus'

const TEXT = bilingual(
  { out: 'Kicsinyítés', in: 'Nagyítás', reset: 'Visszaállítás', close: 'Bezárás', prev: 'Előző kép', next: 'Következő kép', esc: 'ESC bezárás', nav: '← → navigáció' },
  { out: 'Zoom out', in: 'Zoom in', reset: 'Reset', close: 'Close', prev: 'Previous image', next: 'Next image', esc: 'ESC close', nav: '← → navigate' },
)

interface ImageLightboxProps {
  isOpen: boolean
  onClose: () => void
  src: string
  alt: string
  images?: { src: string; alt: string }[]
  initialIndex?: number
}

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 }
}

const imageVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 25
    }
  },
  exit: { 
    opacity: 0, 
    scale: 0.9,
    transition: { duration: 0.2 }
  }
}

export default function ImageLightbox({ 
  isOpen, 
  onClose, 
  src, 
  alt,
  images,
  initialIndex = 0
}: ImageLightboxProps) {
  const t = TEXT[useLocale()]
  const [currentIndex, setCurrentIndex] = useState(initialIndex)
  const [zoom, setZoom] = useState(1)
  const [mounted, setMounted] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  // keyboard: focus lands on Close, Tab stays inside, the opener gets it back on close
  useModalFocus(containerRef, isOpen && mounted, closeRef)
  
  // Get current image
  const currentImage = images ? images[currentIndex] : { src, alt }
  const hasMultiple = images && images.length > 1

  // Mount check for portal
  useEffect(() => {
    setMounted(true)
  }, [])

  // Reset state when lightbox opens
  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(initialIndex)
      setZoom(1)
    }
  }, [isOpen, initialIndex])

  // Reset zoom when navigating between images
  useEffect(() => {
    setZoom(1)
  }, [currentIndex])

  // Navigation functions - defined before useEffect that uses them
  const navigateNext = useCallback(() => {
    if (!images) return
    setCurrentIndex((prev) => (prev + 1) % images.length)
  }, [images])

  const navigatePrev = useCallback(() => {
    if (!images) return
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length)
  }, [images])

  const handleZoomIn = useCallback(() => {
    setZoom((prev) => Math.min(prev + 0.5, 4))
  }, [])

  const handleZoomOut = useCallback(() => {
    setZoom((prev) => Math.max(prev - 0.5, 0.5))
  }, [])

  const handleReset = useCallback(() => {
    setZoom(1)
  }, [])

  // Body scroll lock - separate effect with only isOpen dependency
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  // Keyboard navigation - separate from scroll lock
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Escape':
          onClose()
          break
        case 'ArrowLeft':
          if (hasMultiple) navigatePrev()
          break
        case 'ArrowRight':
          if (hasMultiple) navigateNext()
          break
        case '+':
        case '=':
          handleZoomIn()
          break
        case '-':
          handleZoomOut()
          break
        case '0':
          handleReset()
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, hasMultiple, onClose, navigatePrev, navigateNext, handleZoomIn, handleZoomOut, handleReset])

  // Handle wheel zoom - removed preventDefault to avoid passive listener errors
  const handleWheel = useCallback((e: React.WheelEvent) => {
    // Don't call preventDefault - causes errors with passive listeners
    const delta = e.deltaY > 0 ? -0.1 : 0.1
    setZoom((prev) => Math.max(0.5, Math.min(4, prev + delta)))
  }, [])

  // Handle double click to zoom
  const handleDoubleClick = () => {
    if (zoom === 1) {
      setZoom(2)
    } else {
      handleReset()
    }
  }

  // Don't render on server or when closed
  if (!mounted || !isOpen) return null

  // Use portal to render at document body level
  return createPortal(
    (
        <motion.div 
          className={styles.lightbox} 
          ref={containerRef}
          role="dialog"
          aria-modal="true"
          aria-label={currentImage.alt}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Backdrop */}
          <motion.div
            className={styles.backdrop}
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            onClick={onClose}
          />

          {/* Controls */}
          <div className={styles.controls}>
            <motion.button
              className={styles.controlBtn}
              onClick={handleZoomOut}
              whileTap={{ scale: 0.97 }}
              aria-label={t.out}
              disabled={zoom <= 0.5}
            >
              <ZoomOut size={20} />
            </motion.button>
            <span className={styles.zoomLevel}>{Math.round(zoom * 100)}%</span>
            <motion.button
              className={styles.controlBtn}
              onClick={handleZoomIn}
              whileTap={{ scale: 0.97 }}
              aria-label={t.in}
              disabled={zoom >= 4}
            >
              <ZoomIn size={20} />
            </motion.button>
            <motion.button
              className={styles.controlBtn}
              onClick={handleReset}
              whileTap={{ scale: 0.97 }}
              aria-label={t.reset}
            >
              <RotateCcw size={20} />
            </motion.button>
          </div>

          {/* Close button - same style as FieldDataModal */}
          <button
            ref={closeRef}
            className={styles.closeBtn}
            onClick={onClose}
            aria-label={t.close}
          >
            <X size={20} />
          </button>

          {/* Navigation arrows */}
          {hasMultiple && (
            <>
              <button
                className={`${styles.navBtn} ${styles.prevBtn}`}
                onClick={navigatePrev}
                aria-label={t.prev}
              >
                <ChevronLeft size={24} />
              </button>
              <button
                className={`${styles.navBtn} ${styles.nextBtn}`}
                onClick={navigateNext}
                aria-label={t.next}
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}

          {/* Image container */}
          <motion.div
            className={styles.imageContainer}
            variants={imageVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onWheel={handleWheel}
            onDoubleClick={handleDoubleClick}
          >
            <motion.div
              className={styles.imageWrapper}
              style={{ 
                scale: zoom,
                cursor: zoom > 1 ? 'zoom-out' : 'zoom-in'
              }}
            >
              <Image
                src={currentImage.src}
                alt={currentImage.alt}
                width={1200}
                height={800}
                className={styles.image}
                priority
              />
            </motion.div>
          </motion.div>

          {/* Image counter */}
          {hasMultiple && (
            <div className={styles.counter}>
              {currentIndex + 1} / {images.length}
            </div>
          )}

          {/* Keyboard hints */}
          <div className={styles.hints}>
            <span>{t.esc}</span>
            {hasMultiple && <span>{t.nav}</span>}
            <span>+/- zoom</span>
          </div>
        </motion.div>
    ),
    document.body
  )
}
