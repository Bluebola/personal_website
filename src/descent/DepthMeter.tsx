import type { CSSProperties } from 'react'
import { zones } from '../content/zones.ts'
import styles from './DepthMeter.module.css'
import { jumpToAnchor } from './jump.ts'
import { useDepth } from './useDepth.ts'

export function DepthMeter() {
  const { depth, zone } = useDepth()
  return (
    <nav aria-label="Depth meter" className={styles.meter}>
      <p className={styles.depth}>
        <span className={styles.value}>{depth}</span> m
      </p>
      <ol className={styles.legend}>
        {zones.map((z) => (
          <li key={z.id}>
            <a
              href={`#${z.id}`}
              className={styles.link}
              style={{ '--accent': z.accent } as CSSProperties}
              aria-current={z.id === zone.id ? 'location' : undefined}
              onClick={jumpToAnchor}
            >
              {z.label} <span className={styles.range}>{z.depthFrom === z.depthTo ? `${z.depthFrom} m` : `${z.depthFrom}–${z.depthTo} m`}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
