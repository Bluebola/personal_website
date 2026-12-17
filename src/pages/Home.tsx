import { useEffect, type ComponentType } from 'react'
import { useLocation } from 'react-router'
import { Particles } from '../art/Particles.tsx'
import { zones, type ZoneId } from '../content/zones.ts'
import { DepthMeter } from '../descent/DepthMeter.tsx'
import { ZoneShell } from '../descent/ZoneShell.tsx'
import { Deep } from '../zones/Deep.tsx'
import { Seafloor } from '../zones/Seafloor.tsx'
import { Shallows } from '../zones/Shallows.tsx'
import { Surface } from '../zones/Surface.tsx'
import { Twilight } from '../zones/Twilight.tsx'

const zoneContent: Record<ZoneId, ComponentType> = {
  surface: Surface,
  shallows: Shallows,
  twilight: Twilight,
  deep: Deep,
  seafloor: Seafloor,
}

export default function Home() {
  const { hash } = useLocation()

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  return (
    <>
      <DepthMeter />
      <Particles />
      <main>
        {zones.map((zone) => {
          const Content = zoneContent[zone.id]
          return (
            <ZoneShell key={zone.id} zone={zone}>
              <Content />
            </ZoneShell>
          )
        })}
      </main>
    </>
  )
}
