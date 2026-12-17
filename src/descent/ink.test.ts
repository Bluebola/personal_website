import { expect, test } from 'vitest'
import { inkFor } from './ink.ts'

test('dark water gets white text', () => {
  expect(inkFor('#050d1a')).toBe('#ffffff')
  expect(inkFor('#0f5566')).toBe('#ffffff')
})

test('light water gets black text', () => {
  expect(inkFor('#4fb3e8')).toBe('#000000')
  expect(inkFor('#ffffff')).toBe('#000000')
})
