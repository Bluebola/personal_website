import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { projects } from '../src/content/projects.ts'
import { zones } from '../src/content/zones.ts'

function collectErrors(page: Page) {
  const errors: string[] = []
  page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()))
  page.on('pageerror', (err) => errors.push(err.message))
  return errors
}

test('home shows every zone in depth order', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/')
  const labels = await page.locator('main section h2').allTextContents()
  expect(labels).toEqual(zones.map((zone) => zone.label))
  for (const zone of zones) await expect(page.getByText(zone.caption)).toBeVisible()
  expect(errors).toEqual([])
})

test('depth meter links land on each zone', async ({ page }) => {
  await page.goto('/')
  const meter = page.getByRole('navigation', { name: 'Depth meter' })
  for (const zone of zones) {
    await meter.getByRole('link', { name: new RegExp(`^${zone.label} `) }).click()
    await expect(page).toHaveURL(new RegExp(`#${zone.id}$`))
    await expect(page.locator(`#${zone.id}-label`)).toBeInViewport()
  }
})

test('a deep link to a zone scrolls there on load', async ({ page }) => {
  await page.goto('/#deep')
  await expect(page.locator('#deep-label')).toBeInViewport()
})

test('project card opens its page and resurface returns to projects', async ({ page }) => {
  const [first] = projects
  await page.goto('/')
  await page.getByRole('link', { name: first.title }).click()
  await expect(page).toHaveURL(`/projects/${first.slug}`)
  await expect(page.getByRole('heading', { level: 1, name: first.title })).toBeVisible()
  await page.getByRole('link', { name: '▲ Resurface' }).click()
  await expect(page.locator('#deep-label')).toBeInViewport()
})

test('a project page survives a hard refresh', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto(`/projects/${projects[0].slug}`)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: projects[0].title })).toBeVisible()
  expect(errors).toEqual([])
})

test('an unknown project slug shows the not-found page', async ({ page }) => {
  await page.goto('/projects/nope')
  await expect(page.getByRole('heading', { level: 1, name: 'Nothing down here' })).toBeVisible()
})

for (const zone of zones) {
  test(`no color-contrast violations in ${zone.label}`, async ({ page }) => {
    await page.goto('/')
    const { violations } = await new AxeBuilder({ page }).include(`#${zone.id}`).withRules(['color-contrast']).analyze()
    expect(violations).toEqual([])
  })
}

test('under reduced motion nothing animates', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.locator('#seafloor').waitFor({ state: 'attached' })
  const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)
  expect(running).toBe(0)
})
