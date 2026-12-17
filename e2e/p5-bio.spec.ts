import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { about } from '../src/content/about.ts'

test('the bio panel shows every paragraph and fits the viewport width', async ({ page }, testInfo) => {
  await page.goto('/#shallows')
  const zone = page.locator('#shallows')
  for (const paragraph of about.paragraphs) await expect(zone.getByText(paragraph)).toBeVisible()

  const viewportWidth = page.viewportSize()!.width
  const overflow = await zone.evaluate((section, vw) => {
    const offenders = [section, ...section.querySelectorAll('*')].filter((el) => {
      const rect = el.getBoundingClientRect()
      return rect.right > vw + 0.5 || rect.left < -0.5 || el.scrollWidth > el.clientWidth + 0.5
    })
    return { offenders: offenders.map((el) => el.outerHTML.slice(0, 80)), docScroll: section.ownerDocument.documentElement.scrollWidth }
  }, viewportWidth)
  expect(overflow.offenders).toEqual([])
  expect(overflow.docScroll).toBeLessThanOrEqual(viewportWidth)

  await zone.scrollIntoViewIfNeeded()
  await page.screenshot({ path: `test-results/p5-screens/shallows-${testInfo.project.name}.png` })
})

test('the bio panel has no color-contrast violations', async ({ page }) => {
  await page.goto('/#shallows')
  const { violations } = await new AxeBuilder({ page }).include('#shallows').withRules(['color-contrast']).analyze()
  expect(violations).toEqual([])
})
