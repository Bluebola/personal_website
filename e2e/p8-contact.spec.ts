import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { contact } from '../src/content/contact.ts'

test('the seafloor shows four working contact links', async ({ page }) => {
  await page.goto('/#seafloor')
  const zone = page.locator('#seafloor')
  await expect(zone.getByRole('link')).toHaveCount(4)
  await expect(zone.getByRole('link', { name: contact.email })).toHaveAttribute('href', `mailto:${contact.email}`)
  for (const [name, url] of [['GitHub', contact.github], ['LinkedIn', contact.linkedin]]) {
    const link = zone.getByRole('link', { name })
    await expect(link).toHaveAttribute('href', url)
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  }
})

test('clicking the résumé link downloads a PDF served with HTTP 200', async ({ page }, testInfo) => {
  await page.goto('/#seafloor')
  const resume = page.locator('#seafloor').getByRole('link', { name: /Résumé/ })
  await expect(resume).toBeVisible()
  const [download] = await Promise.all([page.waitForEvent('download'), resume.click()])
  expect(new URL(download.url()).pathname).toBe(contact.resumeUrl)
  const saved = testInfo.outputPath('resume.pdf')
  await download.saveAs(saved)

  const response = await page.request.get(contact.resumeUrl)
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toContain('application/pdf')
  const body = await response.body()
  expect(body.subarray(0, 5).toString('latin1')).toBe('%PDF-')
  expect(body.length).toBeLessThan(5 * 1024)
})

test('nothing renders below the seafloor', async ({ page }, testInfo) => {
  await page.goto('/#seafloor')
  const zone = page.locator('#seafloor')
  await zone.evaluate((seafloor) => seafloor.ownerDocument.defaultView!.scrollTo(0, seafloor.ownerDocument.documentElement.scrollHeight))
  const layout = await zone.evaluate((seafloor) => {
    const doc = seafloor.ownerDocument
    const view = doc.defaultView!
    const pageBottom = doc.documentElement.scrollHeight
    const seafloorBottom = seafloor.getBoundingClientRect().bottom + view.scrollY
    const inFlow = (el: typeof seafloor) => {
      for (let node: typeof seafloor | null = el; node; node = node.parentElement) {
        if (view.getComputedStyle(node).position === 'fixed') return false
      }
      return true
    }
    const below = [...doc.body.querySelectorAll('*')]
      .filter((el) => !seafloor.contains(el) && !el.contains(seafloor) && inFlow(el))
      .filter((el) => {
        const rect = el.getBoundingClientRect()
        return rect.height > 0 && rect.top + view.scrollY >= seafloorBottom - 0.5
      })
      .map((el) => el.outerHTML.slice(0, 80))
    return { pageBottom, seafloorBottom, below, viewport: view.innerWidth, docWidth: doc.documentElement.scrollWidth }
  })
  expect(layout.below).toEqual([])
  expect(layout.pageBottom - layout.seafloorBottom).toBeLessThanOrEqual(1)
  expect(layout.docWidth).toBeLessThanOrEqual(layout.viewport)
  await page.screenshot({ path: `test-results/p8-screens/seafloor-${testInfo.project.name}.png` })
})

test('the contact links have no color-contrast violations', async ({ page }) => {
  await page.goto('/#seafloor')
  const { violations } = await new AxeBuilder({ page }).include('#seafloor').withRules(['color-contrast']).analyze()
  expect(violations).toEqual([])
})
