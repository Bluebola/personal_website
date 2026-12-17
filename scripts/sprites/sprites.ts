// Every sprite on the site, drawn as text pixel grids. Run `node scripts/sprites/build.ts` after an edit.
// '.' is transparent. Frames of one sprite share a size and play left to right.
import { zones, type CreatureId } from '../../src/content/zones.ts'
import type { SpriteDef } from './render.ts'

// Palette anchors shared with src/styles/tokens.css.
const CYAN = '#2de2e6'
const PINK = '#ff3fa4'
const INK = '#061428'
const accent = (creature: CreatureId) => zones.find((z) => z.creature === creature)!.accent

// Copies a frame and paints single pixels over it: [x, y, char].
function paint(frame: readonly string[], pixels: readonly [number, number, string][]): string[] {
  const rows = frame.map((row) => row.split(''))
  for (const [x, y, ch] of pixels) rows[y][x] = ch
  return rows.map((row) => row.join(''))
}

// A four-point twinkle centered on (x, y).
const twinkle = (x: number, y: number): [number, number, string][] => [
  [x, y, 'W'],
  [x - 1, y, 'L'],
  [x + 1, y, 'L'],
  [x, y - 1, 'L'],
  [x, y + 1, 'L'],
]

// ---- Surface: sky, sun, clouds, waterline, jellyfish -------------------------------------------

const sun: SpriteDef = {
  palette: { W: '#fffbe0', Y: '#ffe66b', y: '#ffb84d', r: '#ffd34d' },
  frames: [
    [
      '.......rr.......',
      '.......rr.......',
      '................',
      '.....yyyyyy.....',
      '....yYYYYYYy....',
      '...yYWWYYYYYy...',
      '...yYWYYYYYYy...',
      'rr.yYYYYYYYYy.rr',
      'rr.yYYYYYYYYy.rr',
      '...yYYYYYYYYy...',
      '...yYYYYYYYYy...',
      '....yYYYYYYy....',
      '.....yyyyyy.....',
      '................',
      '.......rr.......',
      '.......rr.......',
    ],
    [
      '................',
      '.r............r.',
      '..r..........r..',
      '.....yyyyyy.....',
      '....yYYYYYYy....',
      '...yYWWYYYYYy...',
      '...yYWYYYYYYy...',
      '...yYYYYYYYYy...',
      '...yYYYYYYYYy...',
      '...yYYYYYYYYy...',
      '...yYYYYYYYYy...',
      '....yYYYYYYy....',
      '.....yyyyyy.....',
      '..r..........r..',
      '.r............r.',
      '................',
    ],
  ],
}

const cloudPalette = { W: '#ffffff', w: '#dff6ff', b: '#a8def5' }

const cloudBig: SpriteDef = {
  palette: cloudPalette,
  frames: [
    [
      '...........WWWW.............',
      '.........WWWWWWWW...........',
      '....WWW.WWWWWWWWWW.WWW......',
      '...WWWWWWWWWWWWWWWWWWWWW....',
      '.WWWWWWWWWWWWWWWWWWWWWWWWW..',
      'WWWWWWWWWWWWWWWWWWWWWWWWWWWW',
      'wwWWWWWWWWWWWWWWWWWWWWWWWWww',
      '.wwwwwwwwwwwwwwwwwwwwwwwwww.',
      '..bbbbbbbbbbbbbbbbbbbbbbbb..',
    ],
  ],
}

const cloudMid: SpriteDef = {
  palette: cloudPalette,
  frames: [
    [
      '......WWWW........',
      '...WWWWWWWWW.WW...',
      '.WWWWWWWWWWWWWWWW.',
      'WWWWWWWWWWWWWWWWWW',
      'wwWWWWWWWWWWWWWWww',
      '.wwwwwwwwwwwwwwww.',
      '...bbbbbbbbbbbb...',
    ],
  ],
}

const cloudSmall: SpriteDef = {
  palette: cloudPalette,
  frames: [['...WWWW...', '.WWWWWWWW.', 'WWWWWWWWWW', '.bbbbbbbb.']],
}

// One tile of the waterline. It repeats across the page; its last row matches the water below it.
export const WATER = '#3fb0df'
const wave: SpriteDef = {
  palette: { W: '#ffffff', A: accent('jellyfish'), d: WATER },
  frames: [
    [
      '...WWWW.........',
      '.WWAAAAWW.......',
      'WAAddddAAWW....W',
      'AddddddddAAWWWWA',
      'dddddddddddAAAAd',
      'dddddddddddddddd',
    ],
  ],
}

const jellyfish: SpriteDef = {
  palette: { O: INK, P: '#ff8fd1', p: PINK, W: '#ffffff', A: accent('jellyfish'), a: CYAN },
  frames: [
    [
      '......OOOO......',
      '....OOPPPPOO....',
      '...OPPWWPPPPO...',
      '..OPWWPPPPPPPO..',
      '..OPWPPPPPPPPO..',
      '.OPPPPPPPPPPPPO.',
      '.OPPPAAPPAAPPPO.',
      '.OpPPAAPPAAPPpO.',
      'OppppppppppppppO',
      'OOpOOpOOOOpOOpOO',
      '..A..a.AA.a..A..',
      '..A..a.A..a..A..',
      '...A.a.AA.a.A...',
      '...A..a.A.a.A...',
    ],
    [
      '................',
      '......OOOO......',
      '....OOPPPPOO....',
      '...OPWWPPPPPO...',
      '...OPWPPPPPPO...',
      '..OPPPPPPPPPPO..',
      '..OPPAAPPAAPPO..',
      '..OpPAAPPAAPpO..',
      '..OppppppppppO..',
      '..OOpOOpOOpOOO..',
      '...A.a.AA.a.A...',
      '...A.a..A.a.A...',
      '....A.a.AA.A....',
      '....A.a..A.A....',
    ],
  ],
}

// ---- Shallows: one sardine, drawn many times as a school ----------------------------------------

const sardines: SpriteDef = {
  palette: { O: INK, s: '#7f9bb3', S: '#e4eef6', c: accent('sardines') },
  frames: [
    [
      '.....sssss...',
      's..sssssssOs.',
      'ssscccccccSSS',
      's..SSSSSSSSS.',
      '.....SSSSS...',
    ],
    [
      's....sssss...',
      '.s.sssssssOs.',
      '.sscccccccSSS',
      '.s.SSSSSSSSS.',
      's....SSSSS...',
    ],
  ],
}

// ---- Twilight: tube worms on a rock -------------------------------------------------------------

// Each worm is a feathery plume on a ringed tube. The plume tips sway: `lean` shifts the top row.
const plume = ['r.rr.r', 'RrRRrR', '.RRRR.', '..RR..']
const rock = [
  '..kWwk.kWwk..kWwk...',
  '.kKKKKkkKKKKkkKKKKk.',
  'kKKkKKKKkKKKKKkKKKKk',
  'kkkkkkkkkkkkkkkkkkkk',
]
// [tube column, plume top row] for each of the three worms.
const worms: [number, number][] = [
  [3, 0],
  [8, 3],
  [14, 1],
]

function wormFrame(lean: number): string[] {
  const rows = Array.from({ length: 20 }, () => Array<string>(20).fill('.'))
  const draw = (x: number, y: number, part: string) =>
    [...part].forEach((ch, i) => ch !== '.' && (rows[y][x + i] = ch))
  for (const [tube, top] of worms) {
    draw(tube - 2 + lean, top, plume[0])
    draw(tube - 2, top + 1, plume[1])
    draw(tube - 2, top + 2, plume[2])
    draw(tube - 2, top + 3, plume[3])
    for (let y = top + 4; y < 20; y++) draw(tube, y, (y - top) % 3 === 0 ? 'ww' : 'Ww')
  }
  return [...rows.map((row) => row.join('')), ...rock]
}

const tubeWorm: SpriteDef = {
  palette: { R: '#ff3b5c', r: accent('tube-worm'), W: '#f4efe2', w: '#b8ae98', K: '#2a5566', k: '#173a48' },
  frames: [wormFrame(-1), wormFrame(1)],
}

// ---- Deep: anglerfish, facing left, lure out front ----------------------------------------------

const anglerTop = [
  '.LL.......................',
  'LllL......................',
  '.LLs......................',
  '....s.....................',
  '.....s.......cccccc.......',
  '......s...ccBBBBBBcc......',
  '.......sccBBBBBBBBBBcc...c',
  '.......cBBBYYBBBBBBBBBc.cB',
  '......cBBBBYOBBBBBBBBBBcBB',
  '.....cBBBBBBBBBBBBBBBBBBBc',
]
const anglerBottom = [
  '.....cbbbbbbbbbbbbbbbc...c',
  '......ccbbbbbbbbbbbcc.....',
  '........ccc..b..ccc.......',
]

const anglerfish: SpriteDef = {
  palette: {
    L: accent('anglerfish'),
    l: '#ffe3f3',
    s: '#8b7fc0',
    c: CYAN,
    B: '#4a3a7a',
    b: '#2c2150',
    Y: '#ffe66b',
    O: INK,
    W: '#f4f4f4',
    m: '#050b18',
  },
  frames: [
    [
      ...anglerTop,
      '....cWmWmWBBBBBBBBBBBBBBBc',
      '....cmmmmmmBBBBBBBbBBBBBBc',
      '....cmmmmmmmBBBBBbbBBBBcBB',
      '....cWmWmWmWBBBBbbbBBBc.cB',
      ...anglerBottom,
    ],
    [
      ...anglerTop,
      '....cBBBBBBBBBBBBBBBBBBBBc',
      '....cWWWWWWbBBBBBBbBBBBBBc',
      '....cbbbbbbbBBBBBbbBBBBcBB',
      '.....cbbbbbbBBBBbbbBBBc.cB',
      ...anglerBottom,
    ],
  ],
}

// ---- Seafloor: a sand floor, a treasure chest on it, and seaweed ---------------------------------

// One tile of the sand floor. It repeats across the zone; the top two rows are the uneven surface.
const sand: SpriteDef = {
  palette: { Y: '#9c8656', y: '#6b5b3a', o: '#c9b27a', c: accent('treasure-chest') },
  frames: [
    [
      '..yy.......yyy..',
      '.yYYy.....yYYYy.',
      'yYYYYyyyyyYYYYYy',
      'YYoYYYYYYYcYYoYY',
      'YYYYYyYYYYYYYYYY',
      'yYYYYYYYyYYYYYYy',
      'yyyyyyyyyyyyyyyy',
    ],
  ],
}

const chest = [
  '......................',
  '....OOOOOOOOOOOOOO....',
  '...OdDDDDDGGDDDDDDO...',
  '..OdDDDDDDGGDDDDDDDO..',
  '..OGGGGGGGGGGGGGGGGO..',
  '..OdDDDDDGOOGDDDDDDO..',
  '..OGGGGGGGCCGGGGGGGO..',
  '..OdDDDDDDGGDDDDDDDO..',
  '..OdDDDDDDDDDDDDDDDO..',
  '..OdDDDDDDGGDDDDDDDO..',
  '..OGGGGGGGGGGGGGGGGO..',
  '..OOOOOOOOOOOOOOOOOO..',
  '.Gg................gG.',
]

const treasureChest: SpriteDef = {
  palette: {
    O: '#1a0f08',
    D: '#8a5426',
    d: '#5a3416',
    G: '#ffcc4d',
    g: '#c98f1e',
    C: accent('treasure-chest'),
    W: '#ffffff',
    L: '#fff3b0',
  },
  frames: [paint(chest, twinkle(5, 3)), paint(chest, twinkle(16, 9)), paint(chest, twinkle(2, 11)), chest],
}

const seaweed: SpriteDef = {
  palette: { G: '#2bbf8f', g: '#17785c' },
  frames: [
    [
      '..G...', '.Gg...', '.Gg...', '..Gg..', '..Gg..', '...Gg.', '...Gg.', '..Gg..', '..Gg..', '.Gg...',
      '.Gg...', '..Gg..', '..Gg..', '...Gg.', '...Gg.', '..Gg..', '..Gg..', '.Gg...', '.Gg...', '..Gg..',
    ],
    [
      '...G..', '...Gg.', '...Gg.', '..Gg..', '..Gg..', '.Gg...', '.Gg...', '..Gg..', '..Gg..', '...Gg.',
      '...Gg.', '..Gg..', '..Gg..', '.Gg...', '.Gg...', '..Gg..', '..Gg..', '...Gg.', '...Gg.', '..Gg..',
    ],
  ],
}

// Keys are file names. The five creature keys match the CreatureId values in zones.ts.
export const sprites: Record<string, SpriteDef> = {
  sun,
  'cloud-big': cloudBig,
  'cloud-mid': cloudMid,
  'cloud-small': cloudSmall,
  wave,
  jellyfish,
  sardines,
  'tube-worm': tubeWorm,
  anglerfish,
  'treasure-chest': treasureChest,
  seaweed,
  sand,
}
