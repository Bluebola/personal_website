# Portfolio build plan

Goal: ship the single-page "descent" portfolio in `spec.md` as a static Vite + React + TypeScript site on Vercel, built as small PRs that each prove themselves.

Each PR owns a fixed set of files, so the Wave B PRs can run in parallel worktrees without merge conflicts. P1 creates every shared file once, with a stub in each slot. Each later PR then replaces only its own stubs.

## Landing order and dependencies

```
Wave A (sequential)    P0 scaffold ──► P1 content model + page skeleton
                                              │
Wave B (parallel,      ┌──────┬──────┬──────┬─┴────┬──────┬──────┬──────┬──────┬──────┐
 each branches         P2     P3     P4     P5     P6     P7     P8     P9     P10    P11
 from trunk after P1)  look   descent surface bio  work   projects contact detail sprites motion
                       └──────┴──────┴──────┴──────┴──┬───┴──────┴──────┴──────┴──────┘
Wave C (sequential)                                  P12 launch pass
```

| PR | Title | Depends on | Owns (only files it may create or edit) | Review gate |
| --- | --- | --- | --- | --- |
| P0 | Scaffold, tooling, CLAUDE.md | trunk | everything at repo root, `src/main.tsx`, `scripts/`, `.github/`, `CLAUDE.md`, `vercel.json` | no |
| P1 | Content model and page skeleton | P0 | `src/content/**`, `src/pages/Home.tsx`, `src/App.tsx`, every stub file listed in P1, port config in `playwright.config.ts` and `scripts/perf.mjs` | yes (data shape) |
| P2 | Visual system | P1 | `src/styles/**`, `src/ui/Panel.*`, `src/ui/GlitchTitle.*`, the `accent` and `water` values in `src/content/zones.ts` | yes (look) |
| P3 | Descent engine and depth meter | P1 | `src/descent/**` | yes (interaction) |
| P4 | Surface zone | P1 | `src/zones/Surface.*` | no |
| P5 | Bio zone | P1 | `src/zones/Shallows.*` | no |
| P6 | Experience timeline zone | P1 | `src/zones/Twilight.*` | no |
| P7 | Projects zone cards | P1 | `src/zones/Deep.*`, `src/ui/ProjectCard.*` | yes (interaction) |
| P8 | Contact zone | P1 | `src/zones/Seafloor.*`, `public/resume.pdf` | no |
| P9 | Project detail pages | P1 | `src/pages/ProjectPage.*` | yes (interaction) |
| P10 | Pixel art sprites | P1 | `src/art/Creature.*`, `src/art/Sky.*`, `public/sprites/**`, `scripts/sprites/**`, `e2e/p10-*.spec.ts`, and `position`/`overflow` on `.shell` in `src/descent/ZoneShell.module.css` | yes (look) |
| P11 | Particles and parallax | P1 | `src/art/Particles.*`, `src/art/parallax.css`, `src/art/Sky.module.css` (cloud drift), `src/descent/ZoneShell.module.css` (stacking and overflow on `.shell`), `e2e/p11-*.spec.ts` | yes (interaction) |
| P12 | Launch pass | P2–P11 | any file, scoped to fixes found by the audit | yes |

Rules every PR follows. P0 writes them into `CLAUDE.md`.

- Edit only the files in your row. If you need a file outside it, stop and land a small trunk PR first.
- Only P0 and P1 change `package.json` or the lockfile. Two parallel lockfile edits always conflict.
- Only P2 edits global CSS. Every other PR uses a CSS module next to its component.
- Content text lives in `src/content/*.ts`. A component never holds copy.

## Data shape (settled in P1)

`src/content/zones.ts` is the one source of truth for depth. The depth meter, the background color, the anchors, and the zone order all read it.

```ts
export type ZoneId = 'surface' | 'shallows' | 'twilight' | 'deep' | 'seafloor';

export interface Zone {
  id: ZoneId;              // also the DOM anchor: /#deep
  label: string;           // "Surface", "Shallows", ...
  depthFrom: number;       // metres, inclusive
  depthTo: number;         // metres, exclusive; equals depthFrom on the seafloor
  accent: string;          // CSS color
  water: string;           // background color for this band
  creature: CreatureId;
  caption: string;         // "Surface. Still got signal."
}

export const zones: readonly Zone[]; // ordered top to bottom
```

The other content files:

```ts
// profile.ts   (read by P4)
{ name: string; tagline: string }

// about.ts     (read by P5)
{ paragraphs: string[]; portrait?: ImageRef }

// experience.ts (read by P6)
interface Job { org: string; role: string; start: YearMonth; end: YearMonth | 'present'; summary: string; highlights: string[] }

// projects.ts  (read by P7 and P9)
interface Project {
  slug: string;            // unique; a unit test enforces it
  title: string; summary: string; stack: string[];
  links: { repo?: string; demo?: string };
  cover: ImageRef;
  detail: { problem: string; role: string; decisions: string[]; screenshots: ImageRef[] };
}

// contact.ts   (read by P8)
{ email: string; github: string; linkedin: string; resumeUrl: string }
```

Depth maps to scroll position per zone. Each zone's section spans its depth band linearly, so `useDepth()` finds the section under the viewport center and interpolates its `depthFrom` and `depthTo`. Variable section heights stay correct on mobile.

## Shared verification

P0 builds the tools that every later PR reruns.

- `npm run check` runs `tsc -b`, `oxlint`, and Vitest.
- `npm run e2e` runs Playwright against `vite preview` at 390×844 and 1440×900. It includes an axe contrast scan at each zone anchor.
- `npm run perf` builds, serves the build, and prints four numbers: initial JS gzip KB, initial CSS gzip KB, mobile Lighthouse LCP, and CLS. Chrome is installed at the default path, so Lighthouse runs locally.

Perf budget for every PR. Measure trunk first with `npm run perf` and record the baseline in the PR. The PR fails if any of these is true:

- Initial JS gzip exceeds 110 KB, or grows more than 10 KB over trunk without a stated reason.
- Mobile Lighthouse LCP exceeds 2.5 s.
- CLS exceeds 0.1.
- Total sprite bytes exceed 150 KB (P10 and later).

Live checks run on `vite preview` in the Orca browser, at both viewports, with screenshots attached to the PR. Every PR that ships motion also runs its live check with `prefers-reduced-motion: reduce` emulated.

---

## P0. Scaffold, tooling, CLAUDE.md

- [x] Depends on: trunk (`main`).
- [x] Files: `package.json`, lockfile, `vite.config.ts`, `tsconfig*.json`, `.oxlintrc.json`, `index.html`, `src/main.tsx`, `src/App.tsx` (placeholder), `playwright.config.ts`, `scripts/perf.mjs`, `.github/workflows/ci.yml`, `vercel.json`, `CLAUDE.md`, `.gitignore`.
- [x] Change: create the Vite `react-ts` app. Install every runtime and dev dependency the plan needs now: `react-router`, `vitest`, `@testing-library/react`, `@playwright/test`, `@axe-core/playwright`, `lighthouse`, `@fontsource/vt323`, and `@fontsource-variable/atkinson-hyperlegible-next` for body text. Add `vercel.json` with the SPA rewrite to `/index.html`. Add CI that runs `npm run check` and `npm run e2e` on each PR. Write `CLAUDE.md` with the stack, the commands, the file-ownership rules above, and a pointer to this plan.
- [x] Result: `npm run dev` serves a page that says "Hello from the surface". A refresh on `/projects/anything` serves the app, not a 404.
- [x] Unit: `npm run check` passes with one smoke test.
- [x] Live: open `/` and `/projects/x` on `vite preview`. Pass when both render the app shell and the console has no errors.
- [x] Perf: run `npm run perf` and record the empty-app numbers as the first trunk baseline. Fail if initial JS gzip exceeds 70 KB.
  - Baseline measured on P0: JS 65.9 KB gzip, CSS 0 KB, LCP 608 ms, CLS 0, Lighthouse 100.
- [x] Operator step outside the repo: connect the GitHub repo to Vercel so each branch gets a preview URL. This plan does not do it for you.

## P1. Content model and page skeleton

- [x] Depends on: P0.
- [x] Files: `src/content/{types,zones,profile,about,experience,projects,contact}.ts`, `src/content/content.test.ts`, `public/content/placeholder.svg`, `src/main.tsx`, `src/App.tsx`, `src/pages/Home.tsx`, `e2e/smoke.spec.ts`, and one stub per later slot: `src/descent/{ZoneShell,DepthMeter}.tsx`, `src/descent/useDepth.ts`, `src/zones/{Surface,Shallows,Twilight,Deep,Seafloor}.tsx`, `src/ui/{Panel,GlitchTitle,ProjectCard}.tsx`, `src/art/{Creature,Sky,Particles}.tsx`, `src/pages/ProjectPage.tsx`, `src/styles/index.css`, `playwright.config.ts`, `scripts/perf.mjs`.
- [x] Change: write the types and placeholder data from the data-shape section. Route `/` to `Home` and `/projects/:slug` to a lazy-loaded `ProjectPage`. `Home` maps over `zones` and renders a `ZoneShell` per zone, with its anchor id, its caption, a `Creature` slot, and its zone component. Mount `DepthMeter` and `Particles` once. Each stub renders plain semantic HTML with its data and no styling. Read the preview port from `PORT` in `playwright.config.ts` and `scripts/perf.mjs`, and set `reuseExistingServer: false`, so parallel worktrees never test each other's server.
- [x] Result: `/` shows five labelled sections in depth order, each with its caption and placeholder content. `/#deep` scrolls to Projects.
- [x] Unit: content tests assert that zones are contiguous and ordered, that project slugs are unique, and that every zone has a caption and an accent.
- [x] Live: on `/`, click each anchor link `#surface` through `#seafloor`. Pass when each lands on the matching heading. Open `/projects/<first slug>`. Pass when the stub shows that project's title.
- [x] Perf: baseline from trunk, then `npm run perf`. Fail per the shared budget.
  - Measured: JS 81.0 KB gzip (trunk 65.9 KB, +15.1 KB from React Router), CSS 0 KB, LCP 761 ms, CLS 0, Lighthouse 100. `ProjectPage` is a separate 0.24 KB chunk.
- [ ] Review gate: the operator approves the data shape before Wave B starts, because every Wave B PR reads it.

## P2. Visual system

- [x] Depends on: P1.
- [x] Files: `src/styles/**`, `src/ui/Panel.*`, `src/ui/GlitchTitle.*`. P0 already installed `@fontsource/vt323` and `@fontsource-variable/atkinson-hyperlegible-next`.
- [x] Change: add color tokens for sky, teal, and navy plus the cyan and pink accents. Set VT323 for headings and UI and the body font for prose. `Panel` becomes a dark navy box with a glowing cyan pixel border. `GlitchTitle` gets the pink and cyan chromatic split. Add a faint scanline overlay that ignores pointer events.
- [x] Result: every section uses the retro type, and panels and the title look like the spec.
- [x] Unit: a render test asserts that `GlitchTitle` keeps its text readable to screen readers once, not three times.
  - Measured: `src/ui/GlitchTitle.test.tsx` finds one heading named by the title, and the rendered text appears once.
- [x] Live: screenshot `/` at both viewports. Pass when the title shows a visible pink and cyan offset and body text uses the body font. With reduced motion emulated, pass when the title does not animate.
  - Measured by `e2e/p2-look.spec.ts` at 390×844 and 1440×900 on `vite preview`: the title screenshot holds more than 200 pink and more than 200 cyan pixels; headings compute to VT323 and panel prose to Atkinson Hyperlegible Next, both loaded with `font-display: swap`; under reduced motion the page runs no animations and two title screenshots 1 s apart match; a click at the centre of "Begin descent" hits the link through the scanline overlay. All 90 e2e tests pass, including every axe contrast scan.
- [x] Perf: fail per the shared budget. Fonts must use `font-display: swap`, and LCP must not regress more than 200 ms over trunk.
  - Measured: trunk JS 82.9 KB gzip, CSS 1.2 KB, LCP 762 ms, CLS 0. Branch JS 82.9 KB, CSS 2.6 KB, LCP 757–758 ms, CLS 0–0.001. Lighthouse LCP on this machine is bimodal on trunk and branch alike (about 760 ms or about 1400 ms per run), so compare runs in the same mode. A size-adjusted local fallback for VT323 keeps the title width the same when the web font swaps in, which took CLS from 0.07 to 0.001.
- [ ] Review gate: the operator approves the look.

## P3. Descent engine and depth meter

- [x] Depends on: P1.
- [x] Files: `src/descent/**`.
- [x] Change: `useDepth()` returns the current depth in metres and the current zone, computed as described in the data-shape section. `ZoneShell` paints its zone's `water` color, so the background steps darker at each boundary. `DepthMeter` is fixed on screen, shows the depth, lists all five zones like a sonar readout, lights the current zone's accent, and jumps to a zone on click. Jumps animate with smooth scroll and are instant under reduced motion.
- [x] Result: scroll from top to bottom and watch the meter count up and the active zone change at each boundary.
- [x] Unit: test the depth interpolation as a pure function over fixed section rectangles, including the seafloor, which sits at 4000 m and has no band.
- [x] Live: at both viewports, scroll to the middle of each zone. Pass when the meter shows a depth inside that zone's range and that zone's legend entry is lit. Click "Seafloor" in the legend. Pass when the Contact heading is in view. Repeat the click with reduced motion emulated. Pass when the jump completes in one frame.
  - Measured at 390×844 and 1440×900 by `e2e/p3-descent.spec.ts`: each zone lit with a depth in its band, Seafloor click glides (not at target after one frame) and lands on the Contact heading at 4000 m, reduced-motion click lands in one frame. The placeholder page is barely taller than one screen, so "middle of a zone" means the scroll position as far through the page as the zone's middle.
- [x] Perf: scroll handling runs in one passive listener with `requestAnimationFrame`. Record a 5-second scroll in a Chrome performance trace. Fail if any frame's main-thread work exceeds 16 ms, plus the shared budget.
  - Measured on trunk `d3dc06a`: JS 81.5 KB gzip, CSS 0.5 KB, LCP 761–762 ms, CLS 0. Branch: JS 82.4 KB gzip (+0.9), CSS 0.9 KB, LCP 761 ms, CLS 0, Lighthouse 100. Scroll trace, 5 s of wheel scrolling: longest main-thread task 1.3 ms at 390×844 and 1.2 ms at 1440×900, none over 16 ms.
- [ ] Review gate: the operator approves the scroll feel and the meter.

## P4. Surface zone

- [x] Depends on: P1.
- [x] Files: `src/zones/Surface.*`.
- [x] Change: show the name through `GlitchTitle`, the tagline, and a "Begin descent ▼" button that jumps to `#shallows`.
- [x] Result: the first screen shows name, tagline, and button above the fold on both viewports.
- [x] Unit: a render test asserts that the name and tagline come from `profile.ts`.
- [x] Live: load `/` at 390×844. Pass when the button is fully visible without scrolling. Click the button. Pass when the Shallows heading is in view. Measured: button at y=405–451 of 844 with scrollY 0; after the click the Shallows heading sits at y=24 (mobile) and y=134 of 900 (desktop).
- [x] Perf: shared budget. Trunk: JS 81 KB, CSS 0 KB, LCP 766 ms, CLS 0. Branch: JS 81 KB, CSS 0.2 KB, LCP 764 ms, CLS 0.

## P5. Bio zone

- [x] Depends on: P1.
- [x] Files: `src/zones/Shallows.*`.
- [x] Change: render `about.ts` paragraphs and the optional portrait inside a `Panel`.
- [x] Result: the Shallows zone reads as a short about-me panel.
- [x] Unit: a render test asserts one paragraph element per entry in `about.ts`.
- [x] Live: screenshot both viewports. Pass when the panel has no horizontal overflow at 390 px and the axe scan reports no contrast violations in the zone.
- [x] Perf: shared budget. A portrait, if present, uses `loading="lazy"` and explicit dimensions.
  - Measured: JS 81.2 KB gzip (trunk 81.0 KB), CSS 0.2 KB (trunk 0 KB), LCP 766 ms (trunk 765 ms), CLS 0, Lighthouse 100. No portrait in `about.ts` yet; a unit test covers the lazy, sized `<img>`.

## P6. Experience timeline zone

- [x] Depends on: P1.
- [x] Files: `src/zones/Twilight.*`.
- [x] Change: render `experience.ts` as a vertical timeline, newest first, with role, org, dates, and highlights.
- [x] Result: the Twilight zone shows each job as a node on a line.
- [x] Unit: a render test asserts newest-first order and that `'present'` renders as "Present".
- [x] Live: screenshot both viewports. Pass when the timeline stacks into one column at 390 px with no overflow, and the axe scan passes.
  - Measured: at 390×844 both jobs share left edge 34 px, right edge 390 px, page overflow 0 px; at 1440×900 overflow 0 px. Axe reports no violations in `#twilight` at either size.
- [x] Perf: shared budget.
  - Measured: JS 81.3 KB gzip (trunk 81.0 KB), CSS 0.3 KB (trunk 0 KB), LCP 764 ms (trunk 765 ms), CLS 0, Lighthouse 100.

## P7. Projects zone cards

- [x] Depends on: P1.
- [x] Files: `src/zones/Deep.*`, `src/ui/ProjectCard.*`.
- [x] Change: render one card per project with title, stack, links, and cover image. The card links to `/projects/<slug>`. The repo and demo links open in a new tab.
- [x] Result: the Deep zone shows a grid of cards that lead to detail pages.
- [x] Unit: a render test asserts one card per project and each card's href.
- [x] Live: click the first card. Pass when the URL is `/projects/<first slug>`. Press Back. Pass when the Projects zone is in view. Tab through the cards with the keyboard. Pass when each card shows a visible focus ring.
  - Measured: the first card goes to `/projects/sonar-sim` at both sizes. After Back, the Deep heading sits at y=0 of 844 (mobile) and y=316 of 900 (desktop). Each focused card shows a 3 px solid outline and its title link a 2 px one. No console errors.
- [x] Perf: shared budget. Cover images use `loading="lazy"` and explicit dimensions, so CLS stays under 0.1.
  - Measured: JS 81.8 KB gzip (trunk 81.5 KB), CSS 0.8 KB (trunk 0.5 KB), LCP 763 ms (trunk 766 ms), CLS 0, Lighthouse 100.
- [ ] Review gate: the operator approves the card interaction.

## P8. Contact zone

- [x] Depends on: P1.
- [x] Files: `src/zones/Seafloor.*`, `public/resume.pdf` (placeholder until P12).
- [x] Change: render email as a `mailto:` link, GitHub, LinkedIn, and a résumé download link from `contact.ts`.
- [x] Result: the seafloor ends the page with four working contact links.
- [x] Unit: a render test asserts each href matches `contact.ts`.
- [x] Live: click the résumé link. Pass when the PDF returns HTTP 200 from `vite preview`. Pass when nothing renders below the seafloor.
- [x] Perf: shared budget.
  - Trunk: JS 81.5 KB gzip, CSS 0.5 KB, LCP 764 ms, CLS 0, Lighthouse 100. P8: JS 81.6 KB, CSS 0.6 KB, LCP 764 ms, CLS 0, Lighthouse 100.

## P9. Project detail pages

- [x] Depends on: P1.
- [x] Files: `src/pages/ProjectPage.*`.
- [x] Change: render problem, role, decisions, stack, screenshots, and links from the project's entry in `projects.ts`, in deep-water style. An unknown slug shows a "Nothing down here" page with a link home. "▲ Resurface" links to `/#deep`.
- [x] Result: every project has its own page, generated from the same data as the cards.
- [x] Unit: render tests cover a known slug and an unknown slug.
- [x] Live: open `/projects/<slug>` directly with a hard refresh on `vite preview`. Pass when the page renders. Click "▲ Resurface". Pass when the home page loads scrolled to Projects. Open `/projects/nope`. Pass when the not-found page renders. Measured: all three pass at 390×844 and 1440×900.
- [x] Perf: the detail page is a separate chunk. Fail if `/` loads the `ProjectPage` chunk, plus the shared budget. Measured: `/` requests no `ProjectPage` chunk (e2e); JS 81.6 KB (trunk 81.5), CSS 0.5 KB, LCP 760 ms (trunk 763), CLS 0.
- [ ] Review gate: the operator approves the page flow.

## P10. Pixel art sprites

- [x] Depends on: P1.
- [x] Files: `src/art/Creature.{tsx,module.css,test.ts}`, `src/art/Creature.sprites.ts` (generated), `src/art/Sky.{tsx,module.css}`, `public/sprites/*.svg` (generated), `scripts/sprites/{sprites,render,build}.ts`, `e2e/p10-sprites.spec.ts`, and `position: relative; overflow: clip` on `.shell` in `src/descent/ZoneShell.module.css`.
- [x] Change: draw original pixel sprites for the sky, clouds, and sun, and one creature per zone: jellyfish, sardine school, tube worm, anglerfish, treasure chest. Render with `image-rendering: pixelated`. Sprites are decorative and use `alt=""`.
  - Each sprite is a text pixel grid in `scripts/sprites/sprites.ts`, with palettes read from the zone accents and the cyan and pink tokens. `node scripts/sprites/build.ts` writes one SVG strip per sprite (one `<rect>` per run of pixels) and the size manifest `src/art/Creature.sprites.ts`; `--check` fails on drift.
  - Idle frames step with CSS `steps()`: jellyfish pulse and bob, sardines flick and drift as a school of seven, tube-worm plumes sway, the anglerfish chomps under a pulsing pink lure glow, the chest twinkles on a pixel sand floor that ends the page, seaweed sways, the sun's rays turn, clouds drift, and the waterline rolls. Reduced motion stops all of it.
  - Placement: on phones the art sits right of each zone heading or in the 4rem band under the content; at 75rem and up it moves into the gutters outside the 62rem column. If P11 gives `.creature-layer` a transform, it must also make it `position: absolute; inset: 0`, or the art loses the section as its positioning context.
- [x] Result: each zone shows its creature, and the surface shows the pixel sky.
- [x] Unit: a test asserts that every `CreatureId` in `zones.ts` has a sprite file.
  - Measured: `src/art/Creature.test.ts` checks that every creature has `public/sprites/<id>.svg`, that the committed SVGs and manifest equal what the grids render (it fails when one grid pixel changes), and that the sprites total under 150 KB.
- [x] Live: screenshot each zone at both viewports. Pass when each creature is visible and does not cover body text.
  - Measured by `e2e/p10-sprites.spec.ts` at 390×844 and 1440×900 on `vite preview`: every creature, the sun, at least three clouds, and the waterline are visible and loaded; no sprite box touches any line of text, link, image, or panel at five points through every animation cycle (the test fails when the anglerfish is moved 4rem down onto its caption); every piece stays inside its zone and the viewport; the seafloor ends on a full-width sand floor at the page bottom, and the chest and every seaweed stand in its top half, so the chest's box ends inside the page (this test failed before the floor landed: the chest bottom sat at 2875.17 px against a 2875 px page on mobile, and desktop had no floor); every sprite has `alt=""` under `aria-hidden`; each scene animates with motion allowed, and with reduced motion no art animation runs and zone screenshots 700 ms apart match. Set `P10_SHOTS` to save full-page and close-up screenshots. All 102 e2e tests pass, including every axe contrast scan.
- [x] Perf: fail if total sprite bytes exceed 150 KB, plus the shared budget.
  - Measured: sprites 43.8 KB total (12 SVGs). Trunk: JS 82.9 KB gzip, CSS 2.6 KB, LCP 758 ms, CLS 0, Lighthouse 100. Branch: JS 83.9 KB gzip, CSS 3.7 KB, LCP 763 ms, CLS 0, Lighthouse 100.
- [ ] Review gate: the operator approves the art.

## P11. Particles and parallax

- [x] Depends on: P1.
- [x] Files: `src/art/Particles.tsx`, `src/art/Particles.module.css`, `src/art/parallax.css`, `src/art/Sky.module.css`, `src/descent/ZoneShell.module.css`, `e2e/p11-motion.spec.ts`.
- [x] Change: add bubbles near the surface and marine snow deeper down. Add parallax to the art in the `.creature-layer` slot that P1's `ZoneShell` renders. Reduced motion removes both.
  - Built: each water zone gets a layer behind its text with a far plane of faint motes, bubbles that rise and sway (dense in the shallows, thinning through the twilight, none below), and marine snow that drifts down (from the twilight, densest on the seafloor). Each zone has at most two moving sheets. Each sheet stamps a seeded tile of particles across the zone as `box-shadow` discs, which keeps them out of LCP, page width and axe's contrast stacks. Zone seams blend over the text-free bands: the bottom 4.5rem of a zone and the top 3rem of the next meet at a 50% mix of the two `water` colours. Clouds drift slowly, one sprite pixel per step.
  - Parallax: the art moves at 80% of the scroll speed for up to 40px (72px at 75rem and up) and settles into place as its zone reaches the middle of the screen. The far plane moves at 65% of the scroll speed. The seafloor's art never moves, so the sand stays at the page bottom. At the top of the page every piece sits exactly where P10 placed it.
  - Not CSS scroll-driven animations: `e2e/p10-sprites.spec.ts` pauses every animation by setting `currentTime` to a number, and Chrome throws on that for a scroll timeline, so any `animation-timeline` would fail the P10 suite. One passive scroll listener schedules a `requestAnimationFrame` that writes only `translate`, from positions measured on resize.
- [x] Result: the water feels alive while you scroll, and nothing moves under reduced motion.
- [x] Unit: none useful. The live checks carry this PR.
- [x] Live: scroll each zone in Chrome. Pass when creature slots move at a different rate from the text. With reduced motion emulated, pass when two screenshots taken 1 s apart are identical. In Firefox, pass when the page renders with no console errors.
  - Measured by `e2e/p11-motion.spec.ts` at 390×844 and 1440×900 on `vite preview`. In the shallows, twilight and deep, 120px of scroll moves the heading 120px, the art 96 to 106px, and the far plane less again (this fails on trunk, where the art moves 120px). At rest every piece is unshifted, and at the bottom the seafloor sand ends the page. Bubble density falls from shallows to twilight to deep and snow rises from twilight to deep to seafloor. Bubbles rise and snow falls over 600ms. At each seam the colour 6px either side differs by at most 25% of the gap between the two waters (trunk: the full gap). With reduced motion, viewport screenshots 1s apart match at five scroll depths, no animation runs in the water, and nothing is translated. axe checks every line of text at six scroll depths with no violation and nothing left "incomplete" (43 nodes each time, same as trunk). Firefox at both sizes and WebKit on the iPhone profile: no console errors, particles drawn, art moves 96px against 120px for the text. JavaScript drives the parallax, so Firefox gets it too.
- [x] Perf: the 5-second scroll trace from P3 shows no frame over 16 ms, plus the shared budget.
  - Measured with `P11_TRACE=1 npx playwright test p11 --workers=1` (a 5 s wheel scroll from top to bottom, CPU throttling off, three runs): longest main-thread task 3.0–3.4 ms at 390×844 and 3.6–4.0 ms at 1440×900. The longest frame was 16.8 ms, one 60 Hz vsync, so no frame was dropped. Trunk: JS 83.9 KB gzip, CSS 3.8 KB, LCP 1402 ms, CLS 0, Lighthouse 100. Branch: JS 86.1 KB gzip (+2.2), CSS 4.3 KB, LCP 1403 ms, CLS 0, Lighthouse 100.
- [ ] Review gate: the operator approves the motion.

## P12. Launch pass

- [ ] Depends on: P2 through P11 merged.
- [ ] Files: content files, `index.html` meta and Open Graph tags, favicon, plus fixes the audit finds.
- [ ] Change: replace placeholder content with real content from the operator. Run the full e2e and axe suite at every zone. Fix anything that fails.
- [ ] Result: the production Vercel URL serves the finished site.
- [ ] Unit: `npm run check` passes.
- [ ] Live: run every live scenario from P3 through P11 on the Vercel preview URL at both viewports. Pass when all pass.
- [ ] Perf: `npm run perf` against the preview URL. Pass when mobile LCP is at most 2.5 s, CLS is at most 0.1, and initial JS gzip is at most 110 KB.
- [ ] Perf note: the LCP element is the name heading, and it paints only after the JS bundle runs, so median LCP is about 1.4 s on simulated mobile. Pre-rendering the surface zone into `index.html` would cut that. Try it if LCP gets close to the budget.
- [ ] Review gate: the operator approves before the production deploy.

## Out of scope until the operator decides

- Ambient sound toggle. Spec open question, so no PR yet.
- Creature and caption wording. The captions live in `zones.ts`, so a rewrite is a one-file edit at any time.
- Logbook blog. The router already accepts more routes, so nothing here blocks it.
- Depth meter range. Decided: real ocean layers. Surface 0 to 200 m, Shallows 200 to 1000 m, Twilight 1000 to 2000 m, Deep 2000 to 4000 m, Seafloor at 4000 m.
