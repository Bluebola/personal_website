import { useEffect, useRef, useState, type ReactNode } from 'react'
import styles from './CardDeck.module.css'

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// A swipeable row of cards. The browser's scroll snapping does the swiping, so touch and trackpad
// feel native; a mouse can drag it, and buttons, dots and arrow keys step through it.
export function CardDeck<T>({ label, items, itemKey, render }: { label: string; items: readonly T[]; itemKey: (item: T) => string; render: (item: T) => ReactNode }) {
  const track = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState(0)

  const cards = () => [...(track.current?.children ?? [])] as HTMLElement[]

  const goTo = (index: number) => {
    const el = track.current
    const card = cards()[Math.max(0, Math.min(items.length - 1, index))]
    if (!el || !card) return
    el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2, behavior: reduced() ? 'auto' : 'smooth' })
  }

  // The active card is the one nearest the middle; checked at most once a frame while scrolling.
  useEffect(() => {
    const el = track.current
    if (!el) return
    let frame = 0
    const measure = () => {
      frame = 0
      const middle = el.scrollLeft + el.clientWidth / 2
      const distances = cards().map((card) => Math.abs(card.offsetLeft + card.offsetWidth / 2 - middle))
      setActive(distances.indexOf(Math.min(...distances)))
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(measure)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      el.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  // Mouse drag. Snapping is off while dragging, then the nearest card glides back to the middle.
  useEffect(() => {
    const el = track.current
    if (!el) return
    let startX = 0
    let startLeft = 0
    let dragging = false
    let moved = false
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      dragging = true
      moved = false
      startX = e.clientX
      startLeft = el.scrollLeft
    }
    const onMove = (e: PointerEvent) => {
      if (!dragging) return
      const dx = e.clientX - startX
      if (!moved && Math.abs(dx) < 5) return
      if (!moved) {
        moved = true
        el.dataset.dragging = ''
        el.setPointerCapture(e.pointerId)
      }
      el.scrollLeft = startLeft - dx
    }
    const onUp = () => {
      if (!dragging) return
      dragging = false
      if (!moved) return
      delete el.dataset.dragging
      const middle = el.scrollLeft + el.clientWidth / 2
      const distances = cards().map((card) => Math.abs(card.offsetLeft + card.offsetWidth / 2 - middle))
      goTo(distances.indexOf(Math.min(...distances)))
    }
    // A drag should not also follow a link the pointer happened to start on.
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault()
        e.stopPropagation()
        moved = false
      }
    }
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    el.addEventListener('click', onClick, true)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
      el.removeEventListener('click', onClick, true)
    }
  })

  return (
    <div className={styles.deck} role="region" aria-roledescription="carousel" aria-label={label}>
      <ul
        ref={track}
        className={styles.track}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault()
            goTo(active + (e.key === 'ArrowRight' ? 1 : -1))
          }
        }}
      >
        {items.map((item, i) => (
          <li
            key={itemKey(item)}
            className={styles.card}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${items.length}`}
            data-active={i === active ? '' : undefined}
            data-cursor="grow"
          >
            {render(item)}
          </li>
        ))}
      </ul>
      <div className={styles.controls}>
        <button type="button" className={styles.step} onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Previous">
          ◀
        </button>
        <div className={styles.dots}>
          {items.map((item, i) => (
            <button
              key={itemKey(item)}
              type="button"
              className={styles.dot}
              aria-label={`Go to ${i + 1} of ${items.length}`}
              aria-current={i === active ? 'true' : undefined}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
        <button type="button" className={styles.step} onClick={() => goTo(active + 1)} disabled={active === items.length - 1} aria-label="Next">
          ▶
        </button>
      </div>
    </div>
  )
}
