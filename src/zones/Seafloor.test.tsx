import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { contact } from '../content/contact.ts'
import { Seafloor } from './Seafloor.tsx'

afterEach(cleanup)

const href = (name: string | RegExp) => screen.getByRole('link', { name }).getAttribute('href')

test('each link points where contact.ts says', () => {
  render(<Seafloor />)
  expect(screen.getAllByRole('link')).toHaveLength(4)
  expect(href(contact.email)).toBe(`mailto:${contact.email}`)
  expect(href('GitHub')).toBe(contact.github)
  expect(href('LinkedIn')).toBe(contact.linkedin)
  expect(href(/Résumé/)).toBe(contact.resumeUrl)
})

test('follows changes to the contact data', () => {
  const other = {
    email: 'diver@sea.test',
    github: 'https://github.com/diver',
    linkedin: 'https://www.linkedin.com/in/diver',
    resumeUrl: '/cv.pdf',
  }
  render(<Seafloor contact={other} />)
  expect(href(other.email)).toBe('mailto:diver@sea.test')
  expect(href('GitHub')).toBe(other.github)
  expect(href('LinkedIn')).toBe(other.linkedin)
  expect(href(/Résumé/)).toBe('/cv.pdf')
})

test('GitHub and LinkedIn open in a new tab without leaking the opener', () => {
  render(<Seafloor />)
  for (const name of ['GitHub', 'LinkedIn']) {
    const link = screen.getByRole('link', { name })
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toBe('noopener noreferrer')
  }
})

test('the résumé link downloads instead of navigating away', () => {
  render(<Seafloor />)
  expect(screen.getByRole('link', { name: /Résumé/ }).hasAttribute('download')).toBe(true)
})
