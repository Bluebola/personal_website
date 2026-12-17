import { expect, test, type Locator, type Page } from '@playwright/test'
import { profile } from '../src/content/profile.ts'
import { projects } from '../src/content/projects.ts'

const SHOTS = 'test-results/p2-screens'

const title = (page: Page) => page.getByRole('heading', { level: 1, name: profile.name })

// Counts pixels in an element's screenshot close to each target color.
async function countColors(page: Page, target: Locator, colors: Record<string, [number, number, number]>) {
  const png = (await target.screenshot()).toString('base64')
  return page.evaluate(
    async ({ png, colors }) => {
      const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob())
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(bitmap, 0, 0)
      const { data } = ctx.getImageData(0, 0, bitmap.width, bitmap.height)
      const counts: Record<string, number> = Object.fromEntries(Object.keys(colors).map((k) => [k, 0]))
      for (let i = 0; i < data.length; i += 4) {
        for (const [name, [r, g, b]] of Object.entries(colors)) {
          if (Math.abs(data[i] - r) + Math.abs(data[i + 1] - g) + Math.abs(data[i + 2] - b) < 60) counts[name]++
        }
      }
      return counts
    },
    { png, colors },
  )
}

test('the title shows a visible pink and cyan split', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const counts = await countColors(page, title(page), { pink: [255, 63, 164], cyan: [45, 226, 230] })
  expect(counts.pink).toBeGreaterThan(200)
  expect(counts.cyan).toBeGreaterThan(200)
})

test('headings use VT323 and body text uses Atkinson Hyperlegible Next, both with font-display swap', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const fonts = await page.evaluate(() => {
    const family = (el: Element) => getComputedStyle(el).fontFamily
    const loaded = [...document.fonts].filter((f) => f.status === 'loaded').map((f) => ({ family: f.family, display: f.display }))
    return {
      title: family(document.querySelector('h1')!),
      zoneHeading: family(document.querySelector('main section h2')!),
      body: family(document.querySelector('.panel p')!),
      loaded,
    }
  })
  expect(fonts.title).toMatch(/^"?VT323/)
  expect(fonts.zoneHeading).toMatch(/^"?VT323/)
  expect(fonts.body).toMatch(/^"?Atkinson Hyperlegible Next Variable/)
  const families = fonts.loaded.map((f) => f.family.replaceAll('"', ''))
  expect(families).toContain('VT323')
  expect(families).toContain('Atkinson Hyperlegible Next Variable')
  const webFonts = fonts.loaded.filter((f) => /^"?(VT323|Atkinson Hyperlegible Next Variable)"?$/.test(f.family))
  expect(webFonts.length).toBeGreaterThanOrEqual(2)
  for (const face of webFonts) expect(face.display).toBe('swap')
})

test('the title glitches with motion allowed and holds still under reduced motion', async ({ page }) => {
  await page.goto('/')
  expect(await title(page).evaluate((el) => el.getAnimations().length)).toBeGreaterThan(0)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const running = await page.evaluate(() => document.getAnimations().length)
  expect(running).toBe(0)
  const before = await title(page).screenshot()
  await page.waitForTimeout(1000)
  const after = await title(page).screenshot()
  expect(after.equals(before)).toBe(true)
})

test('the scanline overlay never takes a click', async ({ page }) => {
  await page.goto('/')
  const button = page.getByRole('link', { name: 'Begin descent ▼' })
  const box = (await button.boundingBox())!
  const hit = await page.evaluate(
    ([x, y]) => document.elementFromPoint(x, y)?.closest('a')?.textContent ?? null,
    [box.x + box.width / 2, box.y + box.height / 2],
  )
  expect(hit).toBe('Begin descent ▼')
  const overlay = await page.evaluate(() => {
    const style = getComputedStyle(document.body, '::after')
    return { position: style.position, pointerEvents: style.pointerEvents, image: style.backgroundImage }
  })
  expect(overlay).toEqual({ position: 'fixed', pointerEvents: 'none', image: expect.stringContaining('repeating-linear-gradient') })
})

test('full-page screenshots of home and a project page', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const pages = [
    ['home', '/', profile.name],
    [projects[0].slug, `/projects/${projects[0].slug}`, projects[0].title],
  ]
  for (const [name, path, heading] of pages) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: `${SHOTS}/${name}-${testInfo.project.name}.png`, fullPage: true })
  }
})
