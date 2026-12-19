import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { about } from '../content/about.ts'
import { Shallows } from './Shallows.tsx'

afterEach(cleanup)

test('renders one paragraph per entry in about.ts, in order', () => {
  const { container } = render(<Shallows />)
  const paragraphs = [...container.querySelectorAll('p:not(.eyebrow)')].map((p) => p.textContent)
  expect(paragraphs).toEqual(about.paragraphs)
})

test('shows no image when there is no portrait', () => {
  render(<Shallows about={{ paragraphs: ['Only text.'], skills: [], awards: [] }} />)
  expect(screen.queryByRole('img')).toBeNull()
})

test('a portrait loads lazily with explicit dimensions', () => {
  const portrait = { src: '/content/placeholder.svg', alt: 'Me on a boat', width: 160, height: 200 }
  render(<Shallows about={{ paragraphs: ['Hi.'], skills: [], awards: [], portrait }} />)
  const img = screen.getByRole('img', { name: 'Me on a boat' })
  expect(img.getAttribute('src')).toBe(portrait.src)
  expect(img.getAttribute('loading')).toBe('lazy')
  expect(img.getAttribute('width')).toBe('160')
  expect(img.getAttribute('height')).toBe('200')
})
