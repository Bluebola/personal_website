import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { projects } from '../src/content/projects.ts'

const deep = '#deep'

test('the first card opens its detail page, and Back returns to the Projects zone', async ({ page }) => {
  const [first] = projects
  await page.goto('/')
  await page.locator(deep).getByRole('link', { name: first.title, exact: true }).click()
  await expect(page).toHaveURL(`/projects/${first.slug}`)
  await page.goBack()
  await expect(page.locator('#deep-label')).toBeInViewport()
})

test('each card shows a visible focus ring when tabbed to', async ({ page }) => {
  await page.goto('/#deep')
  const cards = page.locator(`${deep} article`)
  await expect(cards).toHaveCount(projects.length)
  for (const project of projects) {
    const title = page.locator(deep).getByRole('link', { name: project.title, exact: true })
    // Tab until the card's title link holds focus.
    for (let i = 0; i < 50 && !(await title.evaluate((el) => el.matches(':focus'))); i++) await page.keyboard.press('Tab')
    await expect(title).toBeFocused()
    const card = cards.filter({ has: page.getByRole('link', { name: project.title, exact: true }) })
    await expect(card).toHaveCSS('outline-style', 'solid')
    await expect(card).toHaveCSS('outline-width', '3px')
  }
})

test('repo and demo links open in a new tab', async ({ page }) => {
  await page.goto('/#deep')
  const external = page.locator(`${deep} a[href^="http"]`)
  const expected = projects.flatMap((p) => [p.links.repo, p.links.demo].filter(Boolean))
  await expect(external).toHaveCount(expected.length)
  for (const link of await external.all()) {
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  }
})

test('cards fit the viewport and cover images are lazy and sized', async ({ page }) => {
  await page.goto('/#deep')
  const viewport = page.viewportSize()!
  const boxes = await page.locator(`${deep} article`).evaluateAll((items) => items.map((item) => item.getBoundingClientRect().toJSON()))
  for (const box of boxes) expect(box.right).toBeLessThanOrEqual(viewport.width)
  expect(await page.locator('html').evaluate((html) => html.scrollWidth - html.clientWidth)).toBe(0)
  for (const img of await page.locator(`${deep} article img`).all()) {
    await expect(img).toHaveAttribute('loading', 'lazy')
    await expect(img).toHaveAttribute('width', /^\d+$/)
    await expect(img).toHaveAttribute('height', /^\d+$/)
  }
})

test('the Projects zone has no axe violations', async ({ page }) => {
  await page.goto('/#deep')
  const { violations } = await new AxeBuilder({ page }).include(deep).analyze()
  expect(violations).toEqual([])
})
