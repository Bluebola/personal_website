import { expect, test } from 'vitest'
import { renderAll } from '../../scripts/sprites/render.ts'
import { sprites as grids } from '../../scripts/sprites/sprites.ts'
import { zones } from '../content/zones.ts'
import manifest from './Creature.sprites.ts?raw'

// The committed sprite files, keyed by path from the repo root. Line endings are normalized so a
// checkout that converts to CRLF still compares equal.
const lf = (body: string) => body.replaceAll('\r\n', '\n')
const committed: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(import.meta.glob('/public/sprites/*', { query: '?raw', import: 'default', eager: true })).map(
      ([path, body]) => [path.slice(1), lf(body as string)],
    ),
  ),
  'src/art/Creature.sprites.ts': lf(manifest),
}

test('every creature in zones.ts has a sprite file', () => {
  for (const zone of zones) expect(Object.keys(committed)).toContain(`public/sprites/${zone.creature}.svg`)
})

test('the committed sprites are exactly what the pixel grids render', () => {
  // If this fails, run: node scripts/sprites/build.ts
  expect(committed).toEqual(renderAll(grids))
})

test('all sprites together stay under the 150 KB budget', () => {
  const bytes = Object.entries(committed)
    .filter(([path]) => path.startsWith('public/sprites/'))
    .reduce((sum, [, body]) => sum + new TextEncoder().encode(body).length, 0)
  expect(bytes).toBeLessThan(150 * 1024)
})
