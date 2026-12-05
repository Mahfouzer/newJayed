import { useSyncExternalStore } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

function subscribe(onChange: () => void) {
  const mq = matchMedia(QUERY)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

/**
 * Reduced-motion preference that is safe to branch on while rendering: false on the server
 * and during hydration (so the markup matches), then the real value. framer's own
 * useReducedMotion reads the media query on the first client render, which made the
 * hydrated tree differ from the server HTML.
 */
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => matchMedia(QUERY).matches, () => false)
}
