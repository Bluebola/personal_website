import { render, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import type { Job } from '../content/experience.ts'
import { Twilight } from './Twilight.tsx'

function job(role: string, start: Job['start'], end: Job['end']): Job {
  return { org: `${role} Org`, role, start, end, location: 'Singapore', summary: `${role} summary`, highlights: [`${role} highlight`], stack: [] }
}

test('lists jobs newest first whatever order the data is in', () => {
  const jobs = [job('Oldest', '2020-01', '2021-03'), job('Current', '2025-06', 'present'), job('Middle', '2022-09', '2024-12')]
  const { container } = render(<Twilight jobs={jobs} />)
  const roles = within(container).getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
  expect(roles).toEqual(['Current', 'Middle', 'Oldest'])
})

test('shows dates as month and year, with an open end as Present', () => {
  const { container } = render(<Twilight jobs={[job('Now', '2026-06', 'present'), job('Then', '2025-09', '2026-05')]} />)
  const [now, then] = within(container).getAllByRole('listitem').filter((item) => item.parentElement?.tagName === 'OL')
  expect(now.textContent).toContain('Jun 2026 – Present')
  expect(then.textContent).toContain('Sep 2025 – May 2026')
  expect(container.textContent).not.toContain('present')
})

test('shows each job with its role, org, summary, and every highlight', () => {
  const extra = { ...job('Lead', '2024-01', '2024-06'), highlights: ['Shipped A.', 'Shipped B.'] }
  const { container } = render(<Twilight jobs={[extra]} />)
  const view = within(container)
  expect(view.getByRole('heading', { level: 3, name: 'Lead' })).toBeTruthy()
  expect(view.getByText('Lead Org, Singapore')).toBeTruthy()
  expect(view.getByText('Lead summary')).toBeTruthy()
  expect(view.getByText('Shipped A.')).toBeTruthy()
  expect(view.getByText('Shipped B.')).toBeTruthy()
})
