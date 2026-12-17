import type { CSSProperties } from 'react'
import { zones } from '../content/zones.ts'
import { Sprite } from './Creature.tsx'
import styles from './Sky.module.css'

// The water under the waves fades into the next zone's water, so the bands meet without a seam.
const below = { '--below': zones[1].water } as CSSProperties

// The pixel sky over the surface zone: sun, clouds, and the waterline along its bottom edge.
export function Sky() {
  return (
    <div className={styles.sky} data-sky="" aria-hidden="true">
      <Sprite name="sun" className={styles.sun} />
      <Sprite name="cloud-big" className={styles.cloudBig} />
      <Sprite name="cloud-mid" className={styles.cloudMid} />
      <Sprite name="cloud-small" className={styles.cloudSmall} />
      <Sprite name="cloud-small" className={styles.cloudSmall2} />
      <div className={styles.waterline} style={below} data-waterline="" />
    </div>
  )
}
