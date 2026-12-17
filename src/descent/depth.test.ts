import { describe, expect, test } from 'vitest'
import { zones } from '../content/zones.ts'
import { depthAt, probeOffset, type SectionBox } from './depth.ts'

// Five sections stacked from y = 0: Surface 0-400, Shallows 400-1200,
// Twilight 1200-1700, Deep 1700-2700, Seafloor 2700-2900.
const heights = [400, 800, 500, 1000, 200]
const sections: SectionBox[] = zones.map((zone, i) => {
  const top = heights.slice(0, i).reduce((a, b) => a + b, 0)
  return { zone, top, bottom: top + heights[i] }
})
const byId = (id: string) => zones.find((z) => z.id === id)!

describe('depthAt', () => {
  test('reads 0 m at the top of the surface', () => {
    expect(depthAt(sections, 0)).toEqual({ depth: 0, zone: byId('surface') })
  })

  test('interpolates linearly across a band', () => {
    // Halfway down Shallows (200-1000 m).
    expect(depthAt(sections, 800)).toEqual({ depth: 600, zone: byId('shallows') })
    // A quarter of the way down Deep (2000-4000 m).
    expect(depthAt(sections, 1950)).toEqual({ depth: 2500, zone: byId('deep') })
  })

  test('switches zone exactly at a section boundary', () => {
    expect(depthAt(sections, 1199.9).zone.id).toBe('shallows')
    expect(depthAt(sections, 1200)).toEqual({ depth: 1000, zone: byId('twilight') })
  })

  test('keeps the depth inside the zone band just above a boundary', () => {
    const { depth } = depthAt(sections, 1699.9)
    expect(depth).toBeGreaterThanOrEqual(1000)
    expect(depth).toBeLessThan(2000)
  })

  test('reads 4000 m anywhere on the seafloor, which has no band', () => {
    for (const y of [2700, 2800, 2900, 5000]) expect(depthAt(sections, y)).toEqual({ depth: 4000, zone: byId('seafloor') })
  })

  test('reads the surface above the first section', () => {
    expect(depthAt(sections, -50)).toEqual({ depth: 0, zone: byId('surface') })
  })

  test('counts a gap between sections as the band above it', () => {
    const gapped = sections.map((s, i) => (i === 1 ? { ...s, bottom: s.bottom - 100 } : s))
    const { depth, zone } = depthAt(gapped, 1150)
    expect(zone.id).toBe('shallows')
    expect(depth).toBeLessThan(1000)
  })

  test('works with viewport coordinates after scrolling', () => {
    const scrolled = sections.map((s) => ({ ...s, top: s.top - 1000, bottom: s.bottom - 1000 }))
    expect(depthAt(scrolled, 450)).toEqual({ depth: 1500, zone: byId('twilight') })
  })
})

describe('probeOffset', () => {
  const viewport = 800
  const page = 4000 // max scroll 3200

  test('sits at the top of the viewport at the top of the page', () => {
    expect(probeOffset(0, viewport, page)).toBe(0)
  })

  test('sits at the viewport center in the middle of the page', () => {
    expect(probeOffset(400, viewport, page)).toBe(400)
    expect(probeOffset(1600, viewport, page)).toBe(400)
    expect(probeOffset(2800, viewport, page)).toBe(400)
  })

  test('reaches the bottom of the viewport at the bottom of the page', () => {
    expect(probeOffset(3200, viewport, page)).toBe(800)
  })

  test('moves down the page without ever jumping back', () => {
    let previous = -Infinity
    for (let scroll = 0; scroll <= 3200; scroll += 10) {
      const y = scroll + probeOffset(scroll, viewport, page)
      expect(y).toBeGreaterThanOrEqual(previous)
      previous = y
    }
  })

  test('maps a short page linearly from top to bottom', () => {
    // Max scroll 300 is less than the viewport height.
    expect(probeOffset(0, viewport, 1100)).toBe(0)
    expect(probeOffset(150, viewport, 1100)).toBe(400)
    expect(probeOffset(300, viewport, 1100)).toBe(800)
  })

  test('stays at the top when the page does not scroll', () => {
    expect(probeOffset(0, viewport, 600)).toBe(0)
  })

  test('clamps overscroll', () => {
    expect(probeOffset(-40, viewport, page)).toBe(0)
    expect(probeOffset(3300, viewport, page)).toBe(800)
  })
})
