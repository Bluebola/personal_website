import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { zones, type ZoneId } from '../content/zones.ts'
import { Cursor } from '../ui/Cursor.tsx'
import styles from './Particles.module.css'
import './parallax.css'

type Vars = CSSProperties & Record<`--${string}`, string | number>

// How much life each band of water holds, in particles per 100,000 px² of screen. Bubbles crowd
// the shallows and thin out with depth; marine snow starts in the twilight and thickens toward
// the seafloor. Motes are the strength of the far plane.
const density: Record<ZoneId, { bubbles: number; snow: number; motes: number }> = {
  surface: { bubbles: 0, snow: 0, motes: 0 },
  shallows: { bubbles: 7, snow: 0, motes: 0.5 },
  twilight: { bubbles: 2.5, snow: 3.5, motes: 0.4 },
  deep: { bubbles: 0, snow: 8, motes: 0.32 },
  seafloor: { bubbles: 0, snow: 13, motes: 0.26 },
}

// A zone's main kind is drawn on a near sheet and a far sheet: bigger, brighter and faster up
// close. Where it is thin (under DENSE per 100,000 px²), and for the other kind, one sheet in
// between carries it.
// size is a radius in px, speed is px per second, sway is px either side.
type Range = [number, number]
type Plane = { share: number; size: Range; alpha: Range; speed: Range; sway: Range }
const DENSE = 4
const planes: Record<'bubbles' | 'snow', { near: Plane; far: Plane; single: Plane }> = {
  bubbles: {
    near: { share: 0.55, size: [3, 6], alpha: [0.7, 0.95], speed: [50, 72], sway: [4, 6] },
    far: { share: 0.45, size: [1.5, 3], alpha: [0.35, 0.65], speed: [28, 40], sway: [2, 3] },
    single: { share: 1, size: [2, 5], alpha: [0.5, 0.85], speed: [36, 55], sway: [3, 5] },
  },
  snow: {
    near: { share: 0.5, size: [1.3, 2.4], alpha: [0.55, 0.9], speed: [12, 18], sway: [6, 10] },
    far: { share: 0.5, size: [0.7, 1.3], alpha: [0.3, 0.55], speed: [5, 9], sway: [3, 5] },
    single: { share: 1, size: [0.8, 2], alpha: [0.4, 0.75], speed: [8, 13], sway: [4, 7] },
  },
}

// Seeded, so every visit and every screenshot draws the same water.
function random(seed: number) {
  const next = () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return ([lo, hi]: Range) => lo + next() * (hi - lo)
}

const n1 = (n: number) => n.toFixed(1)

type Kind = 'bubbles' | 'snow'
type Dot = { kind: Kind; x: number; y: number; r: number; a: number }
type Box = { width: number; height: number; screen: number }

function scatter(pick: (r: Range) => number, kind: Kind, count: number, width: number, height: number, size: Range, alpha: Range): Dot[] {
  return Array.from({ length: count }, () => {
    const r = pick(size)
    return { kind, x: pick([r + 3, width - r - 3]), y: pick([r + 3, height - r - 3]), r, a: pick(alpha) }
  })
}

// One shadow is one disc: the element that carries them is a 2 px circle, so a shadow with
// spread s draws a disc of radius 1 + s.
const disc = (x: number, y: number, r: number, color: string, blur = 0) => `${n1(x)}px ${n1(y)}px ${blur}px ${n1(r - 1)}px ${color}`

// Earlier shadows paint on top. A bubble is a glint over a water-filled middle over a bright rim,
// which reads as a ring; a speck of snow or a mote is a pale dot over a soft halo.
function draw({ kind, x, y, r, a }: Dot, water: string) {
  if (kind === 'snow') return [disc(x, y, r, `rgb(236 243 255 / ${a.toFixed(2)})`), disc(x, y, r + 0.8, `rgb(200 220 255 / ${(a * 0.25).toFixed(2)})`, 2)]
  return [
    disc(x - r * 0.4, y - r * 0.4, Math.max(0.6, r * 0.28), `rgb(255 255 255 / ${a.toFixed(2)})`),
    disc(x, y, r - 1.1, `color-mix(in srgb, ${water}, #fff ${Math.round(a * 12)}%)`),
    disc(x, y, r, `rgb(240 253 255 / ${a.toFixed(2)})`),
  ]
}

// Shadows do not repeat like a background, so the tile is stamped across the whole zone, plus one
// tile of room for the drift, and for the far sheet half a screen each way for the parallax.
function stamp(dots: Dot[], tileWidth: number, tile: number, box: Box, kind: Kind, far: boolean, water: string) {
  const reach = far ? box.screen / 2 : 0
  const from = -reach - (kind === 'snow' ? tile : 0)
  const to = box.height + reach + (kind === 'bubbles' ? tile : 0)
  const out: string[] = []
  for (let ty = Math.floor(from / tile) * tile; ty < to; ty += tile) {
    for (let tx = 0; tx < box.width; tx += tileWidth) {
      for (const dot of dots) {
        const [x, y] = [dot.x + tx, dot.y + ty]
        if (y + dot.r > from && y - dot.r < to && x - dot.r < box.width) out.push(...draw({ ...dot, x, y }, water))
      }
    }
  }
  return out.join(', ') || 'none'
}

// One sheet: a tile of particles at seeded spots, stamped across the zone. It drifts one tile
// height per loop, so the loop is seamless, swaying side to side twice on the way. The far sheet
// also carries the zone's faint motes and takes the parallax on `translate`, on top of the drift
// on `transform`. Each sheet is one composited layer, and a zone has at most two.
function Sheet(props: { kind: Kind; plane: Plane; perArea: number; pick: (r: Range) => number; box: Box; water: string; motes?: number; farRef?: (el: HTMLDivElement | null) => void }) {
  const { kind, plane, perArea, pick, box, water, motes, farRef } = props
  // Wide tiles, so a wide screen shows at most one repeat across; narrower on phones.
  const [{ width, tile, dots, sway, speed, phase }] = useState(() => {
    const width = Math.round(pick(innerWidth < 768 ? [440, 640] : [1100, 1500]))
    const tile = Math.round(pick([420, 680]))
    const count = Math.max(1, Math.round((perArea * plane.share * width * tile) / 100_000))
    const dots = scatter(pick, kind, count, width, tile, plane.size, plane.alpha)
    if (motes) dots.push(...scatter(pick, 'snow', Math.round((width * tile) / 9000), width, tile, [0.5, 1.4], [0.5 * motes, motes]))
    return { width, tile, dots, sway: pick(plane.sway), speed: pick(plane.speed), phase: pick([0, 1]) }
  })
  const shadows = useMemo(() => stamp(dots, width, tile, box, kind, Boolean(motes), water), [dots, width, tile, box, kind, motes, water])
  const style: Vars = {
    '--sway': `${n1(sway)}px`,
    '--tile': `${tile}px`,
    '--duration': `${(tile / speed).toFixed(2)}s`,
    '--delay': `${(-phase * (tile / speed)).toFixed(2)}s`,
  }
  const own = dots.filter((d) => d.kind === kind).length
  return (
    <div
      ref={farRef}
      className={`${styles.sheet} ${styles[kind]} ${motes ? styles.far : ''}`}
      style={style}
      data-kind={kind}
      data-far={motes ? '' : undefined}
      data-density={((own * 100_000) / (width * tile)).toFixed(2)}
    >
      <span className={styles.dots} style={{ boxShadow: shadows }} />
    </div>
  )
}

const mix = (a: string, b: string) => `color-mix(in oklab, ${a}, ${b})`

// The size of the zone the water fills, and of the screen; measured whenever either changes.
function useBox() {
  const [box, setBox] = useState<Box>()
  const [node, setNode] = useState<HTMLDivElement | null>(null)
  useEffect(() => {
    if (!node) return
    const resize = new ResizeObserver(() => {
      const next = { width: node.clientWidth, height: node.clientHeight, screen: innerHeight }
      setBox((prev) => (prev && prev.width === next.width && prev.height === next.height && prev.screen === next.screen ? prev : next))
    })
    resize.observe(node)
    return () => resize.disconnect()
  }, [node])
  return [box, setNode] as const
}

// The water inside one zone: blends into its neighbours, a far plane of faint motes, bubbles, snow.
// It sits behind the zone's text and art (ZoneShell makes the section its own stacking context).
function Water({ index, farRef }: { index: number; farRef: (el: HTMLDivElement | null) => void }) {
  const zone = zones[index]
  const above = zones[index - 1]
  const below = zones[index + 1]
  const { motes } = density[zone.id]
  const [box, measure] = useBox()
  // The zone's main kind fills the far sheet, and a near sheet too where it is dense.
  const [main, other]: Kind[] = density[zone.id].bubbles >= density[zone.id].snow ? ['bubbles', 'snow'] : ['snow', 'bubbles']
  const pick = random(index * 7919 + 17)
  const sheet = { pick, water: zone.water }
  // The surface draws its own waterline into the shallows, so that seam needs no blend.
  const blendTop = index > 1
  // The edge strips paint over the particles, so bubbles and snow fade out into the seam.
  return (
    <div ref={measure} className={styles.water} data-particles={zone.id} aria-hidden="true">
      {box && density[zone.id][main] > 0 && (
        <Sheet
          {...sheet}
          box={box}
          kind={main}
          plane={density[zone.id][main] >= DENSE ? planes[main].far : planes[main].single}
          perArea={density[zone.id][main]}
          motes={motes}
          farRef={farRef}
        />
      )}
      {box && density[zone.id][main] >= DENSE && <Sheet {...sheet} box={box} kind={main} plane={planes[main].near} perArea={density[zone.id][main]} />}
      {box && density[zone.id][other] > 0 && <Sheet {...sheet} box={box} kind={other} plane={planes[other].single} perArea={density[zone.id][other]} />}
      <div className={styles.blendTop} style={{ '--blend': blendTop ? mix(above.water, zone.water) : zone.water } as Vars} />
      {below && <div className={styles.blendBottom} style={{ '--blend': mix(zone.water, below.water) } as Vars} />}
    </div>
  )
}

// Parallax, in CSS px. Creatures settle into place as their zone reaches the middle of the screen,
// trailing the text by CREATURE_RATE of the scroll for up to CREATURE_SHIFT px; the far plane
// trails by FAR_RATE, so it reads as deeper still. Offsets ease in over the first RAMP px of scroll,
// so the page at rest draws every creature exactly where P10 placed it.
const CREATURE_RATE = 0.2
const CREATURE_SHIFT = { narrow: 40, wide: 72 }
const FAR_RATE = 0.35
const RAMP = 240

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))

// Scroll-driven CSS animations would be the natural tool, but they cannot be seeked by time,
// and the P10 suite pauses every animation on the page by time. So one rAF per scroll writes
// `translate` on a handful of composited layers, from positions measured only on resize.
function useParallax(far: (HTMLDivElement | null)[], ready: boolean) {
  useEffect(() => {
    if (!ready) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const wide = matchMedia('(min-width: 75rem)')
    let items: { centre: number; pieces: HTMLElement[]; index: number; last: boolean }[] = []
    let frame = 0

    const measure = () => {
      const vh = innerHeight
      items = zones.map((zone, i) => {
        const section = document.getElementById(zone.id)!
        const r = section.getBoundingClientRect()
        return {
          centre: r.top + scrollY + r.height / 2 - vh / 2,
          pieces: [...section.querySelectorAll<HTMLElement>('.creature-layer [data-creature] > *')],
          index: i,
          last: i === zones.length - 1,
        }
      })
    }

    const paint = () => {
      frame = 0
      const y = scrollY
      const shift = wide.matches ? CREATURE_SHIFT.wide : CREATURE_SHIFT.narrow
      const ramp = Math.min(1, y / RAMP)
      const farMax = innerHeight / 2
      for (const item of items) {
        const lag = y - item.centre
        // The seafloor is the bottom of the page, so its sand never lifts off it.
        const creature = item.last ? 0 : ramp * clamp(CREATURE_RATE * lag, -shift, 0)
        for (const piece of item.pieces) piece.style.setProperty('translate', `0 ${creature.toFixed(1)}px`)
        // The far sheet mounts once its zone is measured, so look it up each time.
        far[item.index]?.style.setProperty('translate', `0 ${clamp(FAR_RATE * lag, -farMax, farMax).toFixed(1)}px`)
      }
    }

    const onScroll = () => {
      frame ||= requestAnimationFrame(paint)
    }
    const onLayout = () => {
      measure()
      onScroll()
    }
    const resize = new ResizeObserver(onLayout)

    const start = () => {
      measure()
      paint()
      addEventListener('scroll', onScroll, { passive: true })
      addEventListener('resize', onLayout)
      resize.observe(document.body)
    }
    const stop = () => {
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onLayout)
      resize.disconnect()
      cancelAnimationFrame(frame)
      frame = 0
      for (const item of items) {
        for (const piece of item.pieces) piece.style.removeProperty('translate')
        far[item.index]?.style.removeProperty('translate')
      }
    }
    const sync = () => (reduce.matches ? stop() : start())

    sync()
    reduce.addEventListener('change', sync)
    return () => {
      reduce.removeEventListener('change', sync)
      stop()
    }
  }, [far, ready])
}

// Living water for every zone: bubbles, marine snow, a far plane, and blended zone edges,
// rendered into each zone section, plus parallax on the art in each zone's creature layer.
export function Particles() {
  const [hosts, setHosts] = useState<HTMLElement[]>([])
  const [far] = useState<(HTMLDivElement | null)[]>(() => [])

  // The zone sections belong to ZoneShell; they exist once Home has committed, so this effect
  // reads them from the DOM, an outside system as far as this component is concerned.
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    setHosts(zones.map((zone) => document.getElementById(zone.id)).filter((el) => el !== null))
  }, [])

  useParallax(far, hosts.length === zones.length)

  // The surface is sky and waterline (src/art/Sky.tsx), so its water starts in the shallows.
  return (
    <>
      <Cursor />
      {hosts.length === zones.length &&
        zones.map((zone, i) =>
          i === 0 ? null : createPortal(<Water index={i} farRef={(el) => void (far[i] = el)} />, hosts[i], zone.id),
        )}
    </>
  )
}
