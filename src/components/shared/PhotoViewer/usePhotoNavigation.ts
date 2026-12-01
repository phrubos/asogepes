import { useState, useCallback, useEffect, type RefObject } from 'react'

interface UsePhotoNavigationProps {
    totalItems: number
    initialIndex?: number
    /** the viewer on the page: the arrow keys move it only while its middle is on screen */
    rootRef: RefObject<HTMLElement | null>
}

export function usePhotoNavigation({ totalItems, initialIndex = 0, rootRef }: UsePhotoNavigationProps) {
    const [currentIndex, setCurrentIndex] = useState(initialIndex)

    const next = useCallback(() => {
        setCurrentIndex((prev) => (prev + 1) % totalItems)
    }, [totalItems])

    const prev = useCallback(() => {
        setCurrentIndex((prev) => (prev - 1 + totalItems) % totalItems)
    }, [totalItems])

    const setIndex = useCallback((index: number) => {
        if (index >= 0 && index < totalItems) {
            setCurrentIndex(index)
        }
    }, [totalItems])

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // every viewer of the page listens: without this one key press moved them all, and the others were
            // found on their 2nd or 3rd photo later
            const box = rootRef.current?.getBoundingClientRect()
            const mid = box ? box.top + box.height / 2 : -1
            if (mid < 0 || mid > window.innerHeight) return
            if (e.key === 'ArrowRight') next()
            if (e.key === 'ArrowLeft') prev()
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [next, prev, rootRef])

    // back/forward can restore the page as it was left: it still opens on the first photo
    useEffect(() => {
        const onShow = (e: PageTransitionEvent) => {
            if (e.persisted) setCurrentIndex(initialIndex)
        }
        window.addEventListener('pageshow', onShow)
        return () => window.removeEventListener('pageshow', onShow)
    }, [initialIndex])

    return {
        currentIndex,
        next,
        prev,
        setIndex
    }
}
