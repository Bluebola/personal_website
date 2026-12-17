// Regenerates public/sprites/*.svg and src/art/Creature.sprites.ts from the grids in sprites.ts.
// Usage: node scripts/sprites/build.ts           (write the files)
//        node scripts/sprites/build.ts --check   (exit 1 if a committed file differs)
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { renderAll } from './render.ts'
import { sprites } from './sprites.ts'

const check = process.argv.includes('--check')
const files = renderAll(sprites)
const stale = readdirSync('public/sprites', { withFileTypes: true })
  .filter((d) => d.isFile() && !(`public/sprites/${d.name}` in files))
  .map((d) => `public/sprites/${d.name}`)

if (check) {
  const differ = Object.entries(files)
    .filter(([path, body]) => !existsSync(path) || readFileSync(path, 'utf8') !== body)
    .map(([path]) => path)
  for (const path of [...differ, ...stale]) console.error(`out of date: ${path}`)
  if (differ.length || stale.length) process.exit(1)
  console.log(`${Object.keys(files).length} sprite files up to date`)
} else {
  mkdirSync('public/sprites', { recursive: true })
  for (const path of stale) rmSync(path)
  for (const [path, body] of Object.entries(files)) writeFileSync(path, body)
  const bytes = Object.entries(files)
    .filter(([path]) => path.endsWith('.svg'))
    .reduce((sum, [, body]) => sum + Buffer.byteLength(body), 0)
  console.log(`wrote ${Object.keys(files).length} files, ${(bytes / 1024).toFixed(1)} KB of SVG`)
}
