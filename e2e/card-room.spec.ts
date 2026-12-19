import { expect, test } from '@playwright/test'

type Box = { top: number; right: number; bottom: number; left: number }
const overlap = (a: Box, b: Box) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1

// Every card keeps its own buttons and tags inside it, and no two cards cover each other.
test('cards never overlap, and their buttons and tags stay inside them', async ({ page }) => {
  await page.goto('/')
  await page.locator('#seafloor').waitFor({ state: 'attached' })
  const { cards, controls } = await page.evaluate(() => {
    const box = (el: Element) => {
      const { top, right, bottom, left } = el.getBoundingClientRect()
      return { top: top + scrollY, right, bottom: bottom + scrollY, left }
    }
    const name = (el: Element) => el.querySelector('h3')?.textContent ?? el.textContent!.trim().slice(0, 20)
    const holders = [...document.querySelectorAll('main article, main a[class*="tile"]')]
    return {
      cards: holders.map((el) => ({ name: name(el), box: box(el) })),
      controls: holders.flatMap((el) =>
        [...el.querySelectorAll('a, button, .chips > li')].map((c) => ({ card: name(el), text: c.textContent!.trim(), box: box(c), holder: box(el) })),
      ),
    }
  })
  const problems: string[] = []
  for (let i = 0; i < cards.length; i++)
    for (let j = i + 1; j < cards.length; j++) if (overlap(cards[i].box, cards[j].box)) problems.push(`${cards[i].name} overlaps ${cards[j].name}`)
  for (const c of controls)
    if (c.box.left < c.holder.left - 0.5 || c.box.right > c.holder.right + 0.5 || c.box.bottom > c.holder.bottom + 0.5)
      problems.push(`${c.card}: "${c.text}" sticks out`)
  expect(problems).toEqual([])
})
