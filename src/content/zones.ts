export type ZoneId = 'surface' | 'shallows' | 'twilight' | 'deep' | 'seafloor'

export type CreatureId = 'jellyfish' | 'sardines' | 'tube-worm' | 'anglerfish' | 'treasure-chest'

export interface Zone {
  id: ZoneId
  label: string
  depthFrom: number
  depthTo: number
  accent: string
  water: string
  creature: CreatureId
  caption: string
}

export const SEAFLOOR_DEPTH = 4000

export const zones: readonly Zone[] = [
  {
    id: 'surface',
    label: 'Surface',
    depthFrom: 0,
    depthTo: 200,
    accent: '#7d8fa8',
    water: '#4fb3e8',
    creature: 'jellyfish',
    caption: 'Surface. Still got signal.',
  },
  {
    id: 'shallows',
    label: 'Shallows',
    depthFrom: 200,
    depthTo: 1000,
    accent: '#2de2e6',
    water: '#1d8fa6',
    creature: 'sardines',
    caption: 'Shallows. The friendly bit.',
  },
  {
    id: 'twilight',
    label: 'Twilight',
    depthFrom: 1000,
    depthTo: 2000,
    accent: '#ff4d5e',
    water: '#0f5566',
    creature: 'tube-worm',
    caption: 'Below the light. Real work happens here.',
  },
  {
    id: 'deep',
    label: 'Deep Cut',
    depthFrom: 2000,
    depthTo: SEAFLOOR_DEPTH,
    accent: '#a66bff',
    water: '#0a2a45',
    creature: 'anglerfish',
    caption: 'Deep water. Things glow down here.',
  },
  {
    id: 'seafloor',
    label: 'Seafloor',
    depthFrom: SEAFLOOR_DEPTH,
    depthTo: SEAFLOOR_DEPTH,
    accent: '#ffc94d',
    water: '#050d1a',
    creature: 'treasure-chest',
    caption: 'Seafloor. You made it. Say hi.',
  },
]
