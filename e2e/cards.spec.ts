import { expect, test } from '@playwright/test'

test('the experience cards step with Next and the dots follow', async ({ page }) => {
  await page.goto('/#twilight')
  const deck = page.getByRole('region', { name: 'Experience' })
  const dots = deck.getByRole('button', { name: /^Go to / })
  await expect(dots.first()).toHaveAttribute('aria-current', 'true')
  await deck.getByRole('button', { name: 'Next' }).click()
  await expect(dots.nth(1)).toHaveAttribute('aria-current', 'true')
  await expect(deck.getByText('Incoming').first()).toBeVisible()
})
