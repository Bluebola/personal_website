import type { MouseEvent } from 'react'

/**
 * Scrolls to the anchor a link points at: smooth, or instant under reduced
 * motion. Updates the URL hash without a router navigation, because the home
 * page answers a router hash change with an instant scroll.
 */
export function jumpToAnchor(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const hash = event.currentTarget.hash
  const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)))
  if (!target) return
  event.preventDefault()
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
  window.history.replaceState(window.history.state, '', hash)
}
