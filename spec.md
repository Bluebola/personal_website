# Personal portfolio: spec

## What it is

A single-page portfolio for a CS student. Visitors "dive" from the sea surface down to the ocean floor, and each depth zone holds one section of the portfolio.

## Look and feel

Inspired by the style of Krillion.io, with original art and no copied assets:

- Pixel art: chunky pixel sky, clouds and sun at the surface, pixel sea creatures deeper down.
- Retro terminal type: a pixel/monospace display font (e.g. VT323) for headings and UI, and a readable font for body text.
- CRT feel: faint scanlines, and a pink/cyan chromatic-split effect on the main title.
- Palette: bright sky blue at the top, darkening through teal to near-black navy at the bottom. Accents are cyan and pink.
- UI panels: dark navy boxes with glowing cyan pixel borders.

## Navigation: the descent

- The page starts at the surface: name, one-line tagline, and a "Begin descent ▼" button.
- Scrolling (or the button) sinks the visitor down. The background darkens with depth.
- A fixed depth meter ("0 m … 4000 m") shows how far down you are. Clicking a zone on it jumps there.
- Creatures and particles (bubbles, marine snow) appear at their depth and move with parallax.
- The seafloor is the end of the page.

## Sections (depth zones, top to bottom)

Five zones. Each one has a depth range, an accent color, a pixel creature, and a dry one-line caption. The depth meter's legend lists all five, styled like a sonar readout. The structure follows Krillion's tier list; the creatures and captions are our own.

| Depth | Accent | Creature | Section | Caption (draft) |
| --- | --- | --- | --- | --- |
| 0–200 m | slate grey-blue | jellyfish | Surface: name, tagline, "Begin descent" | "Surface. Still got signal." |
| 200–1000 m | cyan | school of sardines | Bio / about me | "Shallows. The friendly bit." |
| 1000–2000 m | red | tube worm | Work experience (timeline) | "Below the light. Real work happens here." |
| 2000–4000 m | purple | anglerfish | Projects (cards: title, stack, links, image) | "Deep water. Things glow down here." |
| 4000 m | gold | sunken treasure chest | Contact info (email, GitHub, LinkedIn, résumé PDF) | "Seafloor. You made it. Say hi." |

- The water color steps darker at each zone boundary, and the zone's accent color lights up on the depth meter as you pass it.
- Each project card links to its own detail page (see below).

## Project detail pages

- Route: `/projects/<slug>`, one per project.
- Contents: the problem, your role, key technical decisions, the stack, screenshots, and links (repo, demo).
- Same deep-water style as the Projects zone. A "▲ Resurface" link goes back to the Projects zone on the main page.
- Generated from the same project data file as the cards.

## Must-haves

- Works on mobile and desktop.
- Content lives in data files, not hard-coded in components, so updating it is easy.
- Respects `prefers-reduced-motion`: no parallax, and instant jumps instead of animated ones.
- Readable: body text meets contrast requirements at every depth.
- Fast first load; art is lightweight sprites, not video.
- Deploys as a static site.

## Non-goals

- No CMS, database, or login.
- No ads, analytics, or tracking (for now).
- No game mechanics.

## Open questions

- [x] Project detail pages: **yes**.
- [x] "Logbook" blog: **later**. Don't build it now, but don't block adding it.
- [ ] Ambient sound toggle (off by default)?
- [ ] Creatures and captions: confirm or rewrite the drafts above.
- [x] Tech stack: **React + TypeScript on Vite** (no meta-framework). React Router serves `/` and `/projects/:slug`. Content lives in typed data files (`src/content/*.ts`), and the future logbook can use MDX. Animation uses CSS scroll-driven animations plus a little TS, with GSAP only if needed.
- [x] Hosting: **Vercel**, deploying from GitHub, with a preview URL for each branch. Needs an SPA rewrite (`vercel.json`) so `/projects/<slug>` works on refresh.
