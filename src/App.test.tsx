import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import App from './App.tsx'

test('renders the surface heading', () => {
  render(<App />)
  expect(screen.getByRole('heading', { name: 'Hello from the surface' })).toBeDefined()
})
