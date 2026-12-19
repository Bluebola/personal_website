# Personal website

A single-page portfolio where the visitor dives from the sea surface to the seafloor. Each depth zone holds one section. `spec.md` is the product spec. `docs/plan.md` is the build plan, with one section per PR.

## Stack

- Vite, React 19, and TypeScript. No meta-framework.
- React Router serves `/` and `/projects/:slug`.
- Content lives in typed data files under `src/content/`. Components never hold copy. `src/content/zones.ts` is the one source of truth for zone order, depths, colors, and captions.
- Static deploy on Vercel. `vercel.json` rewrites every path to `/index.html`, so deep links survive a refresh.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on port 5173. |
| `npm run check` | Typecheck (`tsc -b`), lint (`oxlint`), and unit tests (`vitest run`). |
| `npm run e2e` | Builds, serves the build on port 4173, and runs Playwright at 390×844 and 1440×900, including an axe contrast scan, plus the smoke tests in WebKit on an iPhone profile. |
| `npm run perf` | Builds, serves the build, runs Lighthouse with mobile emulation three times, and fails if the median breaks a budget. Writes `perf-report.json`. CI runs it on every PR. |

Run `npx playwright install chromium webkit` once before the first `npm run e2e`.

`npm run e2e` and `npm run perf` read the preview port from `PORT` (defaults 4173 and 4174). In a parallel worktree, set a port no other worktree uses, for example `PORT=4401 npm run e2e`. A busy port fails the run instead of testing another worktree's server.

## Perf budget

`scripts/perf.mjs` holds the budget: initial JS at most 110 KB gzip, CSS at most 30 KB gzip, LCP at most 2500 ms, and CLS at most 0.1. Run `npm run perf` on `main` first and record the baseline in the PR, then run it on your branch.

## File ownership

The plan's PRs run in parallel worktrees. Each PR owns a fixed set of files, listed in the table in `docs/plan.md`.

- Edit only the files your PR owns. If you need another file, stop and land a small PR on `main` first.
- Only P0 and P1 change `package.json` or `package-lock.json`. Two parallel lockfile edits always conflict.
- Only the visual-system PR edits global CSS under `src/styles/`. Every other component uses a CSS module next to it.
- Never edit `src/pages/Home.tsx` after P1. It only assembles the zones from `src/content/zones.ts`.

## Testing

Keep it light. This is a small personal site.

- Locally, run `npm run check` only. CI runs `npm run e2e` and `npm run perf` once per PR.
- Each feature adds at most one or two e2e tests of behavior a visitor sees. No pixel, per-frame, or screenshot tests.

## Must-haves to keep green

- Mobile and desktop both work.
- `prefers-reduced-motion: reduce` removes parallax and makes jumps instant.
- Body text passes axe color-contrast at every depth.
- Art is lightweight sprites, never video.
