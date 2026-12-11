import type { KeyboardEvent } from 'react'

/**
 * Props that make a clickable non-button element (a photo frame that opens the lightbox) reachable
 * and operable by keyboard and named for screen readers, without changing its markup or look.
 * Enter and Space open it, like a native button.
 */
export function pressable(onPress: () => void, label: string) {
  return {
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': label,
    onClick: onPress,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        onPress()
      }
    },
  }
}
