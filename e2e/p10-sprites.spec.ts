import { expect, test, type Page } from '@playwright/test'
import { join } from 'node:path'
import { zones } from '../src/content/zones.ts'

// Set P10_SHOTS to a folder to save full-page and close-up screenshots there.
const SHOTS = process.env.P10_SHOTS

const ART =
  '[data-creature] [data-sprite], [data-creature] [data-glow], [data-creature] [data-floor], [data-sky] [data-sprite], [data-sky] [data-waterline]'

interface Box {
  name: string
  scene: string
  section: string
  left: number
  top: number
  right: number
  bottom: number
}

async function ready(page: Page, reducedMotion: 'reduce' | 'no-preference' = 'no-preference') {
  await page.emulateMedia({ reducedMotion })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() =>
    [...document.querySelectorAll<HTMLImageElement>('[data-sprite] img')].every((img) => img.complete),
  )
}

// Page-space boxes of every visible art piece, and of every line of text, link, image, and panel.
function measure(page: Page) {
  return page.evaluate((artSelector) => {
    const isArt = (node: Node) => (node instanceof Element ? node : node.parentElement)?.closest('[data-creature], [data-sky]')
    const sectionOf = (node: Node) => (node instanceof Element ? node : node.parentElement)?.closest('main > section')?.id ?? ''
    const box = (name: string, node: Node, r: DOMRect) => ({
      name,
      scene: (node instanceof Element ? node : node.parentElement)?.closest('[data-creature]')?.getAttribute('data-creature') ?? 'sky',
      section: sectionOf(node),
      left: r.left + scrollX,
      top: r.top + scrollY,
      right: r.right + scrollX,
      bottom: r.bottom + scrollY,
    })
    const art = [...document.querySelectorAll(artSelector)]
      .map((el) => {
        const kind = ['data-glow', 'data-floor'].find((attr) => el.hasAttribute(attr))?.slice(5)
        const name = el.getAttribute('data-sprite') ?? kind ?? 'waterline'
        return box(name, el, el.getBoundingClientRect())
      })
      .filter((b) => b.right > b.left && b.bottom > b.top)

    const content = []
    const main = document.querySelector('main')!
    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent?.trim()
      if (!text || isArt(node)) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      for (const r of range.getClientRects()) if (r.width && r.height) content.push(box(`"${text.slice(0, 24)}"`, node, r))
    }
    for (const el of main.querySelectorAll('a, button, img, .panel')) {
      if (isArt(el)) continue
      const r = el.getBoundingClientRect()
      if (r.width && r.height) content.push(box(el.tagName.toLowerCase(), el, r))
    }
    const sections = Object.fromEntries(
      [...document.querySelectorAll('main > section')].map((s) => [s.id, box(s.id, s, s.getBoundingClientRect())]),
    )
    return { art, content, sections, width: document.documentElement.clientWidth }
  }, ART)
}

const overlaps = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom

// Pauses every animation at the same fraction of its cycle, so a layout read sees that moment.
function seek(page: Page, fraction: number) {
  return page.evaluate((f) => {
    for (const animation of document.getAnimations()) {
      const { duration, delay } = animation.effect!.getComputedTiming()
      animation.pause()
      animation.currentTime = Math.max(0, Number(delay)) + f * Number(duration)
    }
  }, fraction)
}

test('each zone shows its creature, and the surface shows the pixel sky', async ({ page }) => {
  await ready(page)
  for (const zone of zones) {
    const sprite = page.locator(`#${zone.id} [data-creature="${zone.creature}"] img[src="/sprites/${zone.creature}.svg"]`).first()
    await expect(sprite).toBeVisible()
    expect(await sprite.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  }
  const sky = page.locator('#surface [data-sky]')
  await expect(sky.locator('[data-sprite="sun"]')).toBeVisible()
  const clouds = sky.locator('[data-sprite^="cloud-"]')
  const visibleClouds = await clouds.evaluateAll((els) => els.filter((el) => el.getBoundingClientRect().width > 0).length)
  expect(visibleClouds).toBeGreaterThanOrEqual(3)
  await expect(sky.locator('[data-waterline]')).toBeVisible()
  // The waterline runs along the bottom of the surface zone.
  const [line, surface] = await Promise.all([
    sky.locator('[data-waterline]').boundingBox(),
    page.locator('#surface').boundingBox(),
  ])
  expect(line!.width).toBeCloseTo(surface!.width, 0)
  expect(line!.y + line!.height).toBeCloseTo(surface!.y + surface!.height, 0)
})

test('no art touches text or controls, at rest or anywhere in its animation', async ({ page }) => {
  await ready(page)
  for (const fraction of [0, 0.25, 0.5, 0.75, 0.99]) {
    await seek(page, fraction)
    const { art, content, sections, width } = await measure(page)
    expect(art.length).toBeGreaterThan(10)
    const hits = art.flatMap((a) => content.filter((c) => overlaps(a, c)).map((c) => `${a.section}/${a.name} covers ${c.name}`))
    expect(hits, `at ${fraction} of each animation`).toEqual([])
    // Each piece stays whole inside its own zone and on screen.
    for (const a of art) {
      const s = sections[a.section]
      const inside = a.left >= Math.max(0, s.left) && a.right <= Math.min(width, s.right) && a.top >= s.top && a.bottom <= s.bottom
      expect(inside, `${a.section}/${a.name} at ${fraction}`).toBe(true)
    }
  }
})

test('the seafloor ends on a sand floor, with the chest and seaweed resting fully on it', async ({ page }) => {
  await ready(page, 'reduce')
  const scene = page.locator('#seafloor [data-creature="treasure-chest"]')
  const { pageBottom, section, floor, pieces } = await scene.evaluate((root) => {
    const box = (el: Element) => {
      const r = el.getBoundingClientRect()
      return { left: r.left + scrollX, right: r.right + scrollX, top: r.top + scrollY, bottom: r.bottom + scrollY }
    }
    const floorEl = root.querySelector('[data-floor]')
    return {
      pageBottom: document.documentElement.scrollHeight,
      section: box(root.closest('section')!),
      floor: floorEl ? box(floorEl) : null,
      pieces: [...root.querySelectorAll('[data-sprite]')]
        .filter((el) => el.getBoundingClientRect().height > 0)
        .map((el) => ({ name: el.getAttribute('data-sprite')!, ...box(el) })),
    }
  })
  const chest = pieces.find((p) => p.name === 'treasure-chest')!
  expect(chest.bottom).toBeLessThanOrEqual(pageBottom)
  expect(chest.top).toBeGreaterThanOrEqual(section.top)

  // The floor spans the zone and ends the page.
  expect(floor).not.toBeNull()
  expect(floor!.left).toBeCloseTo(section.left, 0)
  expect(floor!.right).toBeCloseTo(section.right, 0)
  expect(floor!.bottom).toBeCloseTo(pageBottom, 0)
  const depth = floor!.bottom - floor!.top
  expect(depth).toBeGreaterThanOrEqual(16)
  // Each piece stands in the floor's top half, so sand shows under all of it.
  expect(pieces.map((p) => p.name)).toContain('seaweed')
  for (const piece of pieces) {
    expect(piece.bottom, piece.name).toBeGreaterThanOrEqual(floor!.top)
    expect(piece.bottom, piece.name).toBeLessThanOrEqual(floor!.top + depth / 2)
  }
})

test('the art is decorative: empty alt text and hidden from assistive tech', async ({ page }) => {
  await ready(page)
  const images = await page.locator('[data-sprite] img').evaluateAll((imgs) =>
    imgs.map((img) => ({ alt: img.getAttribute('alt'), hidden: img.closest('[aria-hidden="true"]') !== null })),
  )
  expect(images.length).toBeGreaterThan(10)
  for (const img of images) expect(img).toEqual({ alt: '', hidden: true })
})

test('every creature idles with motion allowed, and nothing in the art moves under reduced motion', async ({ page }) => {
  const artAnimations = () =>
    page.evaluate(() =>
      Object.fromEntries(
        [...document.querySelectorAll('[data-creature], [data-sky]')].map((scene) => [
          scene.getAttribute('data-creature') ?? 'sky',
          [...scene.querySelectorAll('*')].flatMap((el) => el.getAnimations()).length,
        ]),
      ),
    )
  await ready(page)
  for (const count of Object.values(await artAnimations())) expect(count).toBeGreaterThan(0)

  await ready(page, 'reduce')
  for (const count of Object.values(await artAnimations())) expect(count).toBe(0)
  for (const zone of zones) {
    const scene = page.locator(`#${zone.id}`)
    const before = await scene.screenshot({ animations: 'allow' })
    await page.waitForTimeout(700)
    expect((await scene.screenshot({ animations: 'allow' })).equals(before), zone.id).toBe(true)
  }
})

test('screenshots of the page and each creature', async ({ page }, info) => {
  test.skip(!SHOTS, 'set P10_SHOTS to save screenshots')
  await ready(page, 'reduce')
  const project = info.project.name
  await page.screenshot({ path: join(SHOTS!, `${project}-home.png`), fullPage: true })
  const { art } = await measure(page)
  // One close-up per creature, and one of the sky's sun and clouds.
  for (const group of [...zones.map((z) => z.creature), 'sky']) {
    // The scene's biggest piece and whatever sits near it, so wide screens get a real close-up.
    const pieces = art.filter((a) => a.scene === group && a.name !== 'waterline' && a.name !== 'floor')
    const area = (a: Box) => (a.right - a.left) * (a.bottom - a.top)
    const main = pieces.reduce((big, a) => (area(a) > area(big) ? a : big))
    const near = (a: Box) => Math.abs(a.left + a.right - main.left - main.right) / 2 < 260
    const creatures = pieces.filter((a) => near(a) && Math.abs(a.top + a.bottom - main.top - main.bottom) / 2 < 260)
    const pad = 24
    const left = Math.max(0, Math.min(...creatures.map((a) => a.left)) - pad)
    const top = Math.max(0, Math.min(...creatures.map((a) => a.top)) - pad)
    const right = Math.max(...creatures.map((a) => a.right)) + pad
    const floor = art.find((a) => a.scene === group && a.name === 'floor')
    const bottom = Math.max(...creatures.map((a) => a.bottom), floor?.bottom ?? 0) + (floor ? 0 : pad)
    await page.screenshot({
      path: join(SHOTS!, `${project}-${group}.png`),
      fullPage: true,
      clip: { x: left, y: top, width: right - left, height: bottom - top },
    })
  }
})
