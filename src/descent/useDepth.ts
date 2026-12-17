import { zones, type Zone } from '../content/zones.ts'

export interface DepthReading {
  depth: number
  zone: Zone
}

export function useDepth(): DepthReading {
  return { depth: 0, zone: zones[0] }
}
