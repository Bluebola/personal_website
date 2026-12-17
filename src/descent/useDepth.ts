import { useEffect, useState } from 'react'
import { zones } from '../content/zones.ts'
import { depthAt, probeOffset, type DepthReading, type SectionBox } from './depth.ts'

export type { DepthReading } from './depth.ts'

function measure(): DepthReading | null {
  const sections: SectionBox[] = []
  for (const zone of zones) {
    const rect = document.getElementById(zone.id)?.getBoundingClientRect()
    if (rect) sections.push({ zone, top: rect.top, bottom: rect.bottom })
  }
  if (sections.length === 0) return null
  const root = document.documentElement
  return depthAt(sections, probeOffset(window.scrollY, root.clientHeight, root.scrollHeight))
}

/** The current depth in metres and the zone under the depth probe. */
export function useDepth(): DepthReading {
  const [reading, setReading] = useState<DepthReading>({ depth: zones[0].depthFrom, zone: zones[0] })

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const next = measure()
      if (next) setReading((prev) => (prev.depth === next.depth && prev.zone === next.zone ? prev : next))
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    const resize = new ResizeObserver(schedule)
    resize.observe(document.documentElement)
    return () => {
      window.removeEventListener('scroll', schedule)
      resize.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  return reading
}
