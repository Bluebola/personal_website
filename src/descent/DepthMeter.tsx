import { zones } from '../content/zones.ts'
import { useDepth } from './useDepth.ts'

export function DepthMeter() {
  const { depth, zone } = useDepth()
  return (
    <nav aria-label="Depth meter">
      <p>{depth} m</p>
      <ol>
        {zones.map((z) => (
          <li key={z.id}>
            <a href={`#${z.id}`} aria-current={z.id === zone.id ? 'location' : undefined}>
              {z.label} {z.depthFrom === z.depthTo ? `${z.depthFrom} m` : `${z.depthFrom}–${z.depthTo} m`}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
