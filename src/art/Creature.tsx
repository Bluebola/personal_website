import type { CSSProperties } from 'react'
import type { CreatureId } from '../content/zones.ts'
import styles from './Creature.module.css'
import { sprites, type SpriteName } from './Creature.sprites.ts'

type Vars = CSSProperties & Record<`--${string}`, string | number>

// One sprite from public/sprites, sized to one frame: the sprite's pixel size times --s, which the
// caller's class sets. Animated sprites step through the frames of their strip.
export function Sprite({ name, className, style }: { name: SpriteName; className: string; style?: Vars }) {
  const { width, height, frames } = sprites[name]
  const animated = frames > 1 ? styles.animated : ''
  return (
    <span
      className={`${styles.sprite} ${animated} ${className}`}
      data-sprite={name}
      style={{ '--w': width, '--h': height, '--frames': frames, ...style } as Vars}
    >
      <img className={styles.strip} src={`/sprites/${name}.svg`} alt="" aria-hidden="true" width={width * frames} height={height} />
    </span>
  )
}

// Sardine positions inside the school, in sprite pixels: [x, y, delay in seconds].
const school: [number, number, number][] = [
  [0, 8, 0],
  [16, 2, 0.3],
  [14, 14, 0.15],
  [30, 6, 0.45],
  [28, 20, 0.6],
  [43, 12, 0.2],
  [2, 21, 0.5],
]

function Sardines({ className }: { className: string }) {
  return (
    <span className={`${styles.school} ${className}`}>
      {school.map(([x, y, delay]) => (
        <Sprite key={`${x},${y}`} name="sardines" className={styles.fish} style={{ '--x': x, '--y': y, '--delay': `${delay}s` }} />
      ))}
    </span>
  )
}

function Scene({ id }: { id: CreatureId }) {
  switch (id) {
    case 'jellyfish':
      return (
        <>
          <Sprite name="jellyfish" className={styles.jellyBig} />
          <Sprite name="jellyfish" className={styles.jellySmall} />
        </>
      )
    case 'sardines':
      return (
        <>
          <Sardines className={styles.schoolMain} />
          <Sardines className={styles.schoolFar} />
        </>
      )
    case 'tube-worm':
      return (
        <>
          <Sprite name="tube-worm" className={styles.wormsMain} />
          <Sprite name="tube-worm" className={styles.wormsFar} />
        </>
      )
    case 'anglerfish':
      return (
        <span className={styles.angler}>
          <span className={styles.lureGlow} data-glow="" />
          <Sprite name="anglerfish" className={styles.anglerBody} />
        </span>
      )
    case 'treasure-chest':
      return (
        <>
          <span className={styles.floor} data-floor="" />
          <Sprite name="seaweed" className={styles.weedNear} />
          <Sprite name="treasure-chest" className={styles.chest} />
          <Sprite name="seaweed" className={styles.weedFar} />
          <Sprite name="seaweed" className={styles.weedFar2} />
        </>
      )
  }
}

// The zone's creature. Pieces are absolutely placed against the zone section, clear of its text.
export function Creature({ id }: { id: CreatureId }) {
  return (
    <div className={styles.scene} data-creature={id} aria-hidden="true">
      <Scene id={id} />
    </div>
  )
}
