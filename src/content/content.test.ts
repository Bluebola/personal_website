import { experience as allJobs, isIncoming } from './experience.ts'
import { expect, test } from 'vitest'
import { projects } from './projects.ts'
import { SEAFLOOR_DEPTH, zones } from './zones.ts'

test('zones start at the surface and end on the seafloor', () => {
  expect(zones[0].depthFrom).toBe(0)
  const seafloor = zones[zones.length - 1]
  expect(seafloor.depthFrom).toBe(SEAFLOOR_DEPTH)
  expect(seafloor.depthTo).toBe(SEAFLOOR_DEPTH)
})

test('each zone begins where the one above it ends', () => {
  for (let i = 1; i < zones.length; i++) {
    expect(zones[i].depthFrom).toBe(zones[i - 1].depthTo)
    expect(zones[i - 1].depthTo).toBeGreaterThan(zones[i - 1].depthFrom)
  }
})

test('every zone has a caption, an accent, and a unique id', () => {
  for (const zone of zones) {
    expect(zone.caption).not.toBe('')
    expect(zone.accent).toMatch(/^#[0-9a-f]{6}$/i)
  }
  expect(new Set(zones.map((zone) => zone.id)).size).toBe(zones.length)
})

test('project slugs are unique and URL-safe', () => {
  const slugs = projects.map((project) => project.slug)
  expect(new Set(slugs).size).toBe(slugs.length)
  for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
})

test('a job is incoming only while its start month is in the future', () => {
  const tiktok = allJobs.find((job) => job.org === 'TikTok')!
  expect(isIncoming(tiktok, new Date(2026, 11, 18))).toBe(true)
  expect(isIncoming(tiktok, new Date(2027, 0, 5))).toBe(false)
})
