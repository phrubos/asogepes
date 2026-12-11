'use client'

import { useEffect, type RefObject } from 'react'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Keyboard focus for a custom modal overlay (Modern Web Guidance: dialog): while `open`, focus moves
 * into `ref` (to `initial` if given, else the first focusable element), Tab and Shift+Tab stay inside,
 * and on close the element that had focus before opening gets it back.
 */
export function useModalFocus(
  ref: RefObject<HTMLElement | null>,
  open: boolean,
  initial?: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    if (!open) return
    const opener = document.activeElement as HTMLElement | null
    // the overlay mounts in the same commit: wait a frame so the portal content exists
    const raf = requestAnimationFrame(() => {
      const box = ref.current
      if (!box || box.contains(document.activeElement)) return
      ;(initial?.current ?? box.querySelector<HTMLElement>(FOCUSABLE) ?? box).focus({ preventScroll: true })
    })

    const onKey = (e: KeyboardEvent) => {
      const box = ref.current
      if (e.key !== 'Tab' || !box) return
      const items = Array.from(box.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null)
      if (!items.length) { e.preventDefault(); return }
      const first = items[0]
      const last = items[items.length - 1]
      const inside = box.contains(document.activeElement)
      if (e.shiftKey && (!inside || document.activeElement === first)) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && (!inside || document.activeElement === last)) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)

    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('keydown', onKey)
      if (opener && opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [open, ref, initial])
}
