import { expect, test, type Page } from '@playwright/test'
import { join } from 'node:path'
import { zones } from '../src/content/zones.ts'

// Set P3_SHOTS to a folder to save a screenshot at each step.
async function shot(page: Page, name: string) {
  const dir = process.env.P3_SHOTS
  if (dir) await page.screenshot({ path: join(dir, `${test.info().project.name}-${name}.png`) })
}

const meter = (page: Page) => page.getByRole('navigation', { name: 'Depth meter' })

async function readDepth(page: Page) {
  const text = await meter(page).locator('p').textContent()
  return Number(text?.replace(/[^\d]/g, ''))
}

const litZone = (page: Page) => meter(page).locator('a[aria-current="location"]')

/**
 * Scroll to the middle of a zone: the scroll position that is as far through
 * the page as the zone's middle is, so even short zones near the top or the
 * bottom of a short page can be reached.
 */
async function scrollToMiddleOf(page: Page, id: string) {
  // React renders after the load event in WebKit, so wait for the zone to exist.
  await page.locator(`#${id}`).waitFor({ state: 'attached' })
  await page.evaluate((zoneId) => {
    const root = document.documentElement
    const rect = document.getElementById(zoneId)!.getBoundingClientRect()
    const middle = window.scrollY + rect.top + rect.height / 2
    const max = root.scrollHeight - root.clientHeight
    window.scrollTo({ top: (max * middle) / root.scrollHeight, behavior: 'instant' })
  }, id)
}

const nextFrame = (page: Page) => page.evaluate(() => new Promise<number>((r) => requestAnimationFrame(() => r(window.scrollY))))

test('the meter reads a depth inside each zone and lights it', async ({ page }) => {
  await page.goto('/')
  for (const zone of zones) {
    await scrollToMiddleOf(page, zone.id)
    await expect(litZone(page)).toHaveText(new RegExp(`^${zone.label} `))
    const depth = await readDepth(page)
    if (zone.depthFrom === zone.depthTo) expect(depth).toBe(zone.depthTo)
    else {
      expect(depth).toBeGreaterThanOrEqual(zone.depthFrom)
      expect(depth).toBeLessThan(zone.depthTo)
    }
    await expect(meter(page)).toBeInViewport()
    await shot(page, `middle-${zone.id}`)
  }
})

test('the meter counts up from 0 m to 4000 m on the way down', async ({ page }) => {
  await page.goto('/')
  expect(await readDepth(page)).toBe(0)
  const readings: number[] = []
  const max = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)
  for (let step = 1; step <= 20; step++) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), (max * step) / 20)
    await nextFrame(page)
    await nextFrame(page)
    readings.push(await readDepth(page))
  }
  expect(readings).toEqual([...readings].sort((a, b) => a - b))
  expect(readings.at(-1)).toBe(4000)
})

test('each zone paints its own water, darker with depth', async ({ page }) => {
  await page.goto('/')
  for (const zone of zones) {
    const color = await page.locator(`#${zone.id}`).evaluate((el) => getComputedStyle(el).backgroundColor)
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(zone.water.slice(i, i + 2), 16))
    expect(color).toBe(`rgb(${r}, ${g}, ${b})`)
  }
})

test('clicking Seafloor glides down to the contact section', async ({ page, browserName }) => {
  await page.goto('/')
  await meter(page).getByRole('link', { name: /^Seafloor / }).click()
  const afterOneFrame = await nextFrame(page)
  const max = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)
  // CI's WebKit renders without a GPU, so one frame can outlast the whole glide. Chromium checks it.
  if (browserName !== 'webkit') expect(afterOneFrame).toBeLessThan(max)
  await expect(page.locator('#seafloor-label')).toBeInViewport()
  await expect(page).toHaveURL(/#seafloor$/)
  await expect(litZone(page)).toHaveText(/^Seafloor /)
  await expect.poll(() => readDepth(page)).toBe(4000)
  await shot(page, 'jump-seafloor')
})

test('under reduced motion the Seafloor jump lands in one frame', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await meter(page).getByRole('link', { name: /^Seafloor / }).click()
  const afterOneFrame = await nextFrame(page)
  const max = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)
  const target = await page.evaluate(() => {
    const el = document.getElementById('seafloor')!
    return window.scrollY + el.getBoundingClientRect().top - parseFloat(getComputedStyle(el).scrollMarginTop)
  })
  expect(afterOneFrame).toBe(Math.min(Math.round(target), max))
  await expect(page.locator('#seafloor-label')).toBeInViewport()
  await expect(page).toHaveURL(/#seafloor$/)
  await shot(page, 'jump-seafloor-reduced-motion')
})

test('the meter does not cover a zone heading after a jump', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const meterBox = await meter(page).boundingBox()
  for (const zone of zones) {
    await meter(page).getByRole('link', { name: new RegExp(`^${zone.label} `) }).click()
    const heading = await page.locator(`#${zone.id}-label`).boundingBox()
    expect(heading!.y).toBeGreaterThanOrEqual(meterBox!.y + meterBox!.height)
  }
})
