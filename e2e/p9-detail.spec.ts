import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { projects } from '../src/content/projects.ts'

for (const project of projects) {
  test(`/projects/${project.slug} renders its detail after a hard refresh`, async ({ page }) => {
    await page.goto(`/projects/${project.slug}`)
    await page.reload()
    await expect(page.getByRole('heading', { level: 1, name: project.title })).toBeVisible()
    await expect(page.getByText(project.detail.problem)).toBeVisible()
    await expect(page.getByText(project.detail.role)).toBeVisible()
    for (const decision of project.detail.decisions) await expect(page.getByText(decision)).toBeVisible()
    const shots = page.locator('main img')
    await expect(shots).toHaveCount(project.detail.screenshots.length)
    await expect(shots.first()).toHaveAttribute('loading', 'lazy')
    const overflow = await page.locator('html').evaluate((html) => html.scrollWidth - html.clientWidth)
    expect(overflow).toBe(0)
  })

  test(`/projects/${project.slug} has no axe violations`, async ({ page }) => {
    await page.goto(`/projects/${project.slug}`)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations).toEqual([])
  })
}

test('Resurface from a directly opened project page lands on Projects', async ({ page }) => {
  await page.goto(`/projects/${projects[1].slug}`)
  await page.getByRole('link', { name: '▲ Resurface' }).click()
  await expect(page).toHaveURL(/\/#deep$/)
  await expect(page.locator('#deep-label')).toBeInViewport()
})

test('the not-found page links home and has no axe violations', async ({ page }) => {
  await page.goto('/projects/nope')
  await expect(page.getByRole('heading', { level: 1, name: 'Nothing down here' })).toBeVisible()
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations).toEqual([])
  await page.getByRole('link', { name: 'Back to the surface' }).click()
  await expect(page).toHaveURL(/\/$/)
})

test('the home page does not load the ProjectPage chunk until a project opens', async ({ page }) => {
  const scripts: string[] = []
  page.on('request', (req) => req.resourceType() === 'script' && scripts.push(req.url()))
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  expect(scripts.filter((url) => /ProjectPage/.test(url))).toEqual([])
  await page.getByRole('link', { name: projects[0].title }).click()
  await expect(page.getByRole('heading', { level: 1, name: projects[0].title })).toBeVisible()
  expect(scripts.filter((url) => /ProjectPage/.test(url))).toHaveLength(1)
})
