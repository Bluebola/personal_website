import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { GlitchTitle } from './GlitchTitle.tsx'

afterEach(cleanup)

test('screen readers get the title text once, as one level-one heading', () => {
  const { container } = render(<GlitchTitle>Ada Lovelace</GlitchTitle>)
  expect(screen.getAllByRole('heading', { name: 'Ada Lovelace' })).toHaveLength(1)
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Ada Lovelace')
  expect(container.textContent).toBe('Ada Lovelace')
})
