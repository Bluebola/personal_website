import type { Zone } from '../content/zones.ts'

export interface DepthReading {
  depth: number
  zone: Zone
}

/** A zone's section, measured in the same coordinates as the probe line. */
export interface SectionBox {
  zone: Zone
  top: number
  bottom: number
}

/**
 * Where the depth probe sits, in pixels below the top of the viewport.
 *
 * In the middle of the page it is the viewport center. Over the first and last
 * half-screen of scroll it slides to the viewport's top and bottom edges, so the
 * top of the page reads the surface and the bottom of the page reads the
 * seafloor, however short the first and last sections are.
 */
export function probeOffset(scrollY: number, viewportHeight: number, documentHeight: number): number {
  const maxScroll = Math.max(0, documentHeight - viewportHeight)
  const scroll = Math.min(Math.max(scrollY, 0), maxScroll)
  if (maxScroll <= viewportHeight) return maxScroll === 0 ? 0 : (viewportHeight * scroll) / maxScroll
  const half = viewportHeight / 2
  if (scroll < half) return scroll
  if (maxScroll - scroll < half) return viewportHeight - (maxScroll - scroll)
  return half
}

/**
 * The depth at line `y`. Sections are ordered top to bottom. Each section spans
 * its zone's depth band linearly, from its top to the next section's top. A zone
 * with no band (the seafloor) reads its single depth everywhere.
 */
export function depthAt(sections: readonly SectionBox[], y: number): DepthReading {
  let index = 0
  for (let i = 0; i < sections.length; i++) if (sections[i].top <= y) index = i
  const { zone, top, bottom } = sections[index]
  const end = index + 1 < sections.length ? sections[index + 1].top : bottom
  const t = end > top ? Math.min(Math.max((y - top) / (end - top), 0), 1) : 0
  const depth = zone.depthFrom + (zone.depthTo - zone.depthFrom) * t
  return { depth: Math.min(Math.round(depth), zone.depthTo === zone.depthFrom ? zone.depthTo : zone.depthTo - 1), zone }
}
