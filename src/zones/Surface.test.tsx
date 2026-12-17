import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { profile } from '../content/profile.ts'
import { Surface } from './Surface.tsx'

afterEach(cleanup)

test('shows the name and tagline from profile.ts', () => {
  render(<Surface />)
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(profile.name)
  expect(screen.getByText(profile.tagline)).toBeTruthy()
})

test('the begin descent link points at the Shallows anchor', () => {
  render(<Surface />)
  expect(screen.getByRole('link', { name: 'Begin descent ▼' }).getAttribute('href')).toBe('#shallows')
})
