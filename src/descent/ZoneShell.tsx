import type { ReactNode } from 'react'
import { Creature } from '../art/Creature.tsx'
import type { Zone } from '../content/zones.ts'

export function ZoneShell({ zone, children }: { zone: Zone; children: ReactNode }) {
  return (
    <section id={zone.id} aria-labelledby={`${zone.id}-label`} data-depth-from={zone.depthFrom} data-depth-to={zone.depthTo}>
      <h2 id={`${zone.id}-label`}>{zone.label}</h2>
      <p>{zone.caption}</p>
      <div className="creature-layer">
        <Creature id={zone.creature} />
      </div>
      {children}
    </section>
  )
}
