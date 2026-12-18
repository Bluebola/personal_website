// Builds the site, serves the build, and prints the numbers the perf budget checks.
// Usage: npm run perf            (exits 1 if any budget fails)
// Lighthouse runs RUNS times and the budget checks the median, because a single run is noisy.
import { spawn, execSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { join } from 'node:path'
import * as chromeLauncher from 'chrome-launcher'
import lighthouse from 'lighthouse'

const BUDGET = { jsGzipKB: 110, cssGzipKB: 30, lcpMs: 2500, cls: 0.1 }
const PORT = Number(process.env.PORT ?? 4174)
const RUNS = Number(process.env.PERF_RUNS ?? 3)
const URL = `http://localhost:${PORT}/`

execSync('npm run build', { stdio: 'inherit' })

const html = readFileSync('dist/index.html', 'utf8')
const refs = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1])
const gzipKB = (ext) =>
  refs
    .filter((r) => r.endsWith(ext))
    .reduce((sum, r) => sum + gzipSync(readFileSync(join('dist', r))).length, 0) / 1024

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', PORT, '--strictPort'])
await new Promise((resolve, reject) => {
  server.stdout.on('data', (d) => d.toString().includes(String(PORT)) && resolve())
  server.on('exit', (code) => reject(new Error(`vite preview exited with ${code}`)))
})

const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]
const runs = []
try {
  for (let i = 0; i < RUNS; i++) {
    const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new'] })
    try {
      const { lhr } = await lighthouse(URL, { port: chrome.port, onlyCategories: ['performance'], output: 'json' })
      const lcpNode = lhr.audits['lcp-breakdown-insight']?.details?.items?.find((item) => item.type === 'node')
      runs.push({
        lcpMs: Math.round(lhr.audits['largest-contentful-paint'].numericValue),
        cls: +lhr.audits['cumulative-layout-shift'].numericValue.toFixed(3),
        lighthouseScore: Math.round(lhr.categories.performance.score * 100),
        lcpElement: lcpNode?.nodeLabel ?? 'unknown',
      })
    } finally {
      await chrome.kill()
    }
  }
} finally {
  server.kill()
}
console.table(runs)

const result = {
  jsGzipKB: +gzipKB('.js').toFixed(1),
  cssGzipKB: +gzipKB('.css').toFixed(1),
  lcpMs: median(runs.map((r) => r.lcpMs)),
  cls: median(runs.map((r) => r.cls)),
  lighthouseScore: median(runs.map((r) => r.lighthouseScore)),
  runs,
}
writeFileSync('perf-report.json', JSON.stringify(result, null, 2) + '\n')

const failures = Object.entries(BUDGET).filter(([k, max]) => result[k] > max)
console.table(Object.entries(result).filter(([k]) => k !== 'runs').map(([metric, value]) => ({ metric, value, budget: BUDGET[metric] ?? '-' })))
if (failures.length) {
  console.error(`Over budget: ${failures.map(([k]) => k).join(', ')}`)
  process.exit(1)
}
console.log('Perf budget: pass')
