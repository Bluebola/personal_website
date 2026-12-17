import { expect, test } from '@playwright/test'
import { profile } from '../src/content/profile.ts'

test('the first screen shows name, tagline, and a fully visible begin descent button', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: profile.name })).toBeInViewport({ ratio: 1 })
  await expect(page.getByText(profile.tagline)).toBeInViewport({ ratio: 1 })
  await expect(page.getByRole('link', { name: 'Begin descent ▼' })).toBeInViewport({ ratio: 1 })
  expect(await page.evaluate<number>('window.scrollY')).toBe(0)
})

test('begin descent lands on the Shallows heading', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Begin descent ▼' }).click()
  await expect(page).toHaveURL(/#shallows$/)
  await expect(page.getByRole('heading', { level: 2, name: 'Shallows' })).toBeInViewport()
})
