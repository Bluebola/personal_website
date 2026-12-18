import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { join } from 'node:path'
import { zones } from '../src/content/zones.ts'

// Set P11_SHOTS to a folder to save screenshots down the page and a strip of frames of the motion.
const SHOTS = process.env.P11_SHOTS

const water = zones.slice(1).map((z) => z.id)

async function ready(page: Page, reducedMotion: 'reduce' | 'no-preference' = 'no-preference') {
  await page.emulateMedia({ reducedMotion })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  await page.locator('[data-particles="seafloor"]').waitFor({ state: 'attached' })
}

const frames = (page: Page, n = 2) =>
  page.evaluate((count) => new Promise<void>((done) => {
    const tick = (left: number) => (left ? requestAnimationFrame(() => tick(left - 1)) : done())
    tick(count)
  }), n)

async function scrollTo(page: Page, y: number) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y)
  await frames(page)
}

// Screen y of a zone's heading, of its first piece of art, and of its far plane of motes.
const planes = (page: Page, id: string) =>
  page.evaluate((zoneId) => {
    const section = document.getElementById(zoneId)!
    const piece = [...section.querySelectorAll('.creature-layer [data-creature] > *')].find((el) => el.getBoundingClientRect().height > 0)!
    const far = section.querySelector('[data-far]')!
    // Without the drift, which runs on its own clock.
    const drift = getComputedStyle(far).transform
    const shift = new DOMMatrix(drift === 'none' ? '' : drift).f
    return { text: section.querySelector('h2')!.getBoundingClientRect().top, creatures: piece.getBoundingClientRect().top, far: far.getBoundingClientRect().top - shift }
  }, id)

// The scroll position at which a zone sits in the middle of the screen.
const middleOf = (page: Page, id: string) =>
  page.evaluate((zoneId) => {
    const r = document.getElementById(zoneId)!.getBoundingClientRect()
    return Math.round(r.top + scrollY + r.height / 2 - innerHeight / 2)
  }, id)

test('creatures trail the text and the far plane trails further, as each zone scrolls into place', async ({ page }) => {
  await ready(page)
  for (const id of ['shallows', 'twilight', 'deep']) {
    const middle = await middleOf(page, id)
    await scrollTo(page, middle - 150)
    const before = await planes(page, id)
    await scrollTo(page, middle - 30)
    const after = await planes(page, id)
    const moved = (key: keyof typeof before) => after[key] - before[key]
    // The page scrolled 120 px: the text moves the full 120 px up the screen.
    expect(moved('text'), id).toBeCloseTo(-120, 0)
    // The creatures move at least 10% less, and the far plane less again.
    expect(moved('creatures'), id).toBeGreaterThan(-108)
    expect(moved('creatures'), id).toBeLessThan(-40)
    expect(moved('far'), id).toBeGreaterThan(moved('creatures') + 5)
  }
})

test('at rest at the top, and on the seafloor at the bottom, every creature sits where its zone placed it', async ({ page }) => {
  await ready(page)
  // How far parallax has moved each zone's art, in px: 0 means exactly where P10 placed it.
  const shifts = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('main > section')].map((s) => {
        const moved = [...s.querySelectorAll<HTMLElement>('.creature-layer [data-creature] > *')].map((el) => new DOMMatrix(getComputedStyle(el).translate === 'none' ? '' : `translate(${getComputedStyle(el).translate.split(' ').join(',')})`).f)
        return Math.max(0, ...moved.map(Math.abs))
      }),
    )
  expect(await shifts()).toEqual(zones.map(() => 0))
  await scrollTo(page, 100_000)
  expect((await shifts()).at(-1)).toBe(0)
  // The sand still ends the page.
  const floor = await page.locator('[data-floor]').evaluate((el) => el.getBoundingClientRect().bottom - innerHeight)
  expect(floor).toBeCloseTo(0, 0)
})

test('bubbles thin out with depth and marine snow thickens toward the seafloor', async ({ page }) => {
  await ready(page)
  // Particles per 100,000 px² of screen, summed over the sheets that draw each kind in a zone.
  const density = (id: string, kind: 'bubbles' | 'snow') =>
    page.locator(`[data-particles="${id}"] [data-kind="${kind}"]`).evaluateAll((els) => els.reduce((sum, el) => sum + Number(el.getAttribute('data-density')), 0))
  const [bubbles, snow] = await Promise.all(
    (['bubbles', 'snow'] as const).map((kind) => Promise.all(water.map((id) => density(id, kind)))),
  )
  // shallows, twilight, deep, seafloor
  expect(bubbles[0]).toBeGreaterThan(bubbles[1])
  expect(bubbles[1]).toBeGreaterThan(bubbles[2])
  expect(bubbles[3]).toBe(0)
  expect(snow[0]).toBe(0)
  expect(snow[1]).toBeGreaterThan(0)
  expect(snow[1]).toBeLessThan(snow[2])
  expect(snow[2]).toBeLessThan(snow[3])
  expect(await page.locator('[data-particles="surface"] [data-kind]').count()).toBe(0)
})

test('bubbles rise and snow falls while you watch', async ({ page }) => {
  await ready(page)
  // Where each sheet of particles sits on screen.
  const drift = (kind: string) => page.locator(`[data-kind="${kind}"]`).evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top))
  const [b0, s0] = [await drift('bubbles'), await drift('snow')]
  expect(b0.length + s0.length).toBeGreaterThan(4)
  await page.waitForTimeout(600)
  const [b1, s1] = [await drift('bubbles'), await drift('snow')]
  // Every sheet moved the right way, bar one that may have wrapped to the start of its loop.
  expect(b1.filter((y, i) => y < b0[i]).length).toBeGreaterThanOrEqual(b0.length - 1)
  expect(s1.filter((y, i) => y > s0[i]).length).toBeGreaterThanOrEqual(s0.length - 1)
})

// Median color of one screen row, from a viewport screenshot decoded in the page.
async function rowColors(page: Page, rows: number[]) {
  const png = (await page.screenshot()).toString('base64')
  return page.evaluate(
    async ({ data, ys }) => {
      const img = new Image()
      img.src = `data:image/png;base64,${data}`
      await img.decode()
      const canvas = new OffscreenCanvas(img.width, img.height)
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0)
      return ys.map((y) => {
        const { data: px } = ctx.getImageData(0, Math.round(y), img.width, 1)
        return [0, 1, 2].map((c) => {
          const values = []
          for (let i = c; i < px.length; i += 4) values.push(px[i])
          return values.sort((a, b) => a - b)[values.length >> 1]
        })
      })
    },
    { data: png, ys: rows },
  )
}

test('the water blends from one zone into the next instead of meeting at a hard edge', async ({ page }) => {
  // Reduced motion, so the particles hold still for the screenshot.
  await ready(page, 'reduce')
  // The surface draws its own waterline into the shallows; every seam below it is blended here.
  for (let i = 2; i < zones.length; i++) {
    const seam = await page.locator(`#${zones[i].id}`).evaluate((el) => el.getBoundingClientRect().top + scrollY)
    await scrollTo(page, seam - 400)
    const at = seam - (await page.evaluate(() => scrollY))
    // 6 px either side of the seam: two rows 12 px apart, so the CRT scanlines (every 3 px) match.
    const [above, below] = await rowColors(page, [at - 6, at + 6])
    const hex = (h: string) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16))
    const full = Math.max(...hex(zones[i - 1].water).map((c, k) => Math.abs(c - hex(zones[i].water)[k])))
    const jump = Math.max(...above.map((c, k) => Math.abs(c - below[k])))
    expect(jump, `${zones[i - 1].id} into ${zones[i].id}`).toBeLessThanOrEqual(full * 0.25)
  }
})

// axe cannot see through a layer it thinks covers text, and reports that text as "incomplete"
// instead of failing it. This holds the particles to the same bar as trunk: every line checked.
test('axe checks the contrast of every line of text at every depth, with the water moving', async ({ page }) => {
  await ready(page)
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
  for (const f of [0, 0.2, 0.4, 0.6, 0.8, 1]) {
    await scrollTo(page, Math.round(max * f))
    const { passes, violations, incomplete } = await new AxeBuilder({ page }).include('main').withRules(['color-contrast']).analyze()
    const nodes = (results: typeof passes) => results.flatMap((r) => r.nodes.map((n) => n.target.join(' ')))
    expect(nodes(violations), `violations at ${f} of the page`).toEqual([])
    expect(nodes(incomplete), `unchecked at ${f} of the page`).toEqual([])
    expect(nodes(passes).length).toBeGreaterThan(30)
  }
})

test('under reduced motion nothing moves: two screenshots 1 s apart match, at every depth', async ({ page }) => {
  await ready(page, 'reduce')
  // Every animation in the water.
  const waterAnimations = () =>
    page.evaluate(() => document.getAnimations().filter((a) => ((a.effect as KeyframeEffect).target as Element | null)?.closest('[data-particles]')).length)
  expect(await waterAnimations()).toBe(0)
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
  for (const f of [0, 0.25, 0.5, 0.75, 1]) {
    await scrollTo(page, Math.round(max * f))
    const before = await page.screenshot()
    await page.waitForTimeout(1000)
    expect((await page.screenshot()).equals(before), `at ${f} of the page`).toBe(true)
    // No parallax either: scrolling leaves every plane where its zone put it.
    const shifted = await page.evaluate(() => [
      ...[...document.querySelectorAll('.creature-layer [data-creature] > *')].filter((el) => getComputedStyle(el).translate !== 'none'),
      ...[...document.querySelectorAll('[data-far]')].filter((el) => getComputedStyle(el).translate !== 'none'),
    ].length)
    expect(shifted).toBe(0)
  }
})

// Timing needs the machine to itself, so this runs only when asked: P11_TRACE=1 npx playwright test p11 --workers=1
test('a 5 s scroll from top to bottom keeps every main-thread task under 16 ms and drops no frame', async ({ page, browser, browserName }) => {
  test.skip(!process.env.P11_TRACE || browserName !== 'chromium', 'set P11_TRACE to record a Chrome trace')
  await ready(page)
  await page.waitForTimeout(500)
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
  await page.mouse.move(200, 400)
  await page.evaluate(() => {
    const w = window as unknown as { gaps: number[] }
    w.gaps = []
    let last = performance.now()
    const tick = (t: number) => {
      w.gaps.push(t - last)
      last = t
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  await browser.startTracing(page, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'] })
  const steps = 100
  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, Math.ceil(max / steps) + 1)
    await page.waitForTimeout(50)
  }
  const trace = JSON.parse((await browser.stopTracing()).toString()) as {
    traceEvents: { name: string; tid: number; dur?: number; args?: { name?: string } }[]
  }
  const gaps = await page.evaluate(() => (window as unknown as { gaps: number[] }).gaps.slice(1))
  expect(await page.evaluate(() => scrollY)).toBeGreaterThanOrEqual(max - 1)
  const main = trace.traceEvents.find((e) => e.name === 'thread_name' && e.args?.name === 'CrRendererMain')!.tid
  const tasks = trace.traceEvents.filter((e) => e.tid === main && e.name === 'RunTask' && e.dur)
  const longest = Math.max(...tasks.map((e) => e.dur!)) / 1000
  const longestGap = Math.max(...gaps)
  const note = `longest main-thread task ${longest.toFixed(1)} ms over ${tasks.length} tasks; ${gaps.length} frames, longest ${longestGap.toFixed(1)} ms`
  test.info().annotations.push({ type: 'scroll trace', description: note })
  console.log(`[${test.info().project.name}] ${note}`)
  expect(longest).toBeLessThanOrEqual(16)
  // One frame at 60 Hz is 16.7 ms; anything longer is a dropped frame.
  expect(longestGap).toBeLessThan(17.5)
})

test('screenshots down the page and a strip of frames of the motion', async ({ page }, info) => {
  test.skip(!SHOTS, 'set P11_SHOTS to save screenshots')
  await ready(page)
  const project = info.project.name
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
  for (const f of [0, 0.2, 0.4, 0.6, 0.8, 1]) {
    await scrollTo(page, Math.round(max * f))
    await page.waitForTimeout(300)
    await page.screenshot({ path: join(SHOTS!, `${project}-scroll-${Math.round(f * 100)}.png`) })
  }
  // A slow scroll through the shallows into the twilight, one frame every 40 px.
  const start = await middleOf(page, 'shallows')
  for (let i = 0; i < 12; i++) {
    await scrollTo(page, start - 200 + i * 40)
    await page.waitForTimeout(120)
    await page.screenshot({ path: join(SHOTS!, `${project}-frame-${String(i).padStart(2, '0')}.png`) })
  }
})
