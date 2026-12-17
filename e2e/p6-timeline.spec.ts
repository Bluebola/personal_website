import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { experience } from '../src/content/experience.ts'

const twilight = '#twilight'

test('the timeline lists every job newest first, with Present for the current one', async ({ page }) => {
  await page.goto('/#twilight')
  const roles = await page.locator(`${twilight} ol > li h3`).allTextContents()
  const endOf = (end: string) => (end === 'present' ? Infinity : Date.parse(end))
  const newestFirst = [...experience].sort((a, b) => endOf(b.end) - endOf(a.end) || Date.parse(b.start) - Date.parse(a.start))
  expect(roles).toEqual(newestFirst.map((job) => job.role))
  await expect(page.locator(twilight).getByText(/– Present$/).first()).toBeVisible()
})

test('the timeline stacks into one column without horizontal overflow', async ({ page }) => {
  await page.goto('/#twilight')
  const jobs = page.locator(`${twilight} ol > li`)
  const boxes = await jobs.evaluateAll((items) => items.map((item) => item.getBoundingClientRect().toJSON()))
  const viewport = page.viewportSize()!
  for (const box of boxes) {
    expect(box.left).toBe(boxes[0].left)
    expect(box.right).toBeLessThanOrEqual(viewport.width)
  }
  for (let i = 1; i < boxes.length; i++) expect(boxes[i].top).toBeGreaterThanOrEqual(boxes[i - 1].bottom)
  const overflow = await page.locator('html').evaluate((html) => html.scrollWidth - html.clientWidth)
  expect(overflow).toBe(0)
})

test('the timeline has no axe violations', async ({ page }) => {
  await page.goto('/#twilight')
  const { violations } = await new AxeBuilder({ page }).include(twilight).analyze()
  expect(violations).toEqual([])
})
