import { useEffect, useRef, useState } from 'react'
import styles from './Cursor.module.css'

const QUERY = '(hover: hover) and (pointer: fine)'
const REDUCE = '(prefers-reduced-motion: reduce)'
const GROW = 'a, button, [role="button"], [data-cursor="grow"]'
// Share of the remaining distance the ring closes each frame, and how close counts as caught up.
const EASE = 0.2
const SETTLE = 0.1

function useActive() {
  const [active, setActive] = useState(false)
  useEffect(() => {
    const fine = matchMedia(QUERY)
    const reduce = matchMedia(REDUCE)
    const sync = () => setActive(fine.matches && !reduce.matches)
    sync()
    fine.addEventListener('change', sync)
    reduce.addEventListener('change', sync)
    return () => {
      fine.removeEventListener('change', sync)
      reduce.removeEventListener('change', sync)
    }
  }, [])
  return active
}

// A sonar ring that trails the pointer on mouse and trackpad devices, and pings on click. It sits
// beside the normal cursor, never in place of it. Every move writes straight to the DOM, so React
// renders only when the media queries change.
export function Cursor() {
  const active = useActive()
  const ring = useRef<HTMLDivElement>(null)
  const layer = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ring.current
    const host = layer.current
    if (!active || !el || !host) return
    let x = 0
    let y = 0
    let tx = 0
    let ty = 0
    let frame = 0
    let shown = false

    const paint = () => {
      x += (tx - x) * EASE
      y += (ty - y) * EASE
      if (Math.abs(tx - x) < SETTLE && Math.abs(ty - y) < SETTLE) {
        x = tx
        y = ty
        frame = 0
      } else {
        frame = requestAnimationFrame(paint)
      }
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
      tx = e.clientX
      ty = e.clientY
      if (!shown) {
        // Appear where the pointer is, rather than sweeping in from the corner.
        shown = true
        x = tx
        y = ty
        el.dataset.shown = ''
      }
      const target = e.target instanceof Element ? e.target : null
      if (target?.closest(GROW)) el.dataset.grow = ''
      else delete el.dataset.grow
      frame ||= requestAnimationFrame(paint)
    }

    const onOut = (e: PointerEvent) => {
      if (e.relatedTarget) return
      shown = false
      delete el.dataset.shown
    }

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
      const ripple = document.createElement('span')
      ripple.className = styles.ripple
      ripple.style.left = `${e.clientX}px`
      ripple.style.top = `${e.clientY}px`
      ripple.addEventListener('animationend', () => ripple.remove(), { once: true })
      host.append(ripple)
    }

    addEventListener('pointermove', onMove, { passive: true })
    addEventListener('pointerdown', onDown, { passive: true })
    document.addEventListener('pointerout', onOut, { passive: true })
    return () => {
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerdown', onDown)
      document.removeEventListener('pointerout', onOut)
      cancelAnimationFrame(frame)
      host.replaceChildren()
    }
  }, [active])

  if (!active) return null
  return (
    <div ref={layer} className={styles.layer} aria-hidden="true">
      <div ref={ring} className={styles.ring}>
        <span className={styles.dot} />
      </div>
    </div>
  )
}
