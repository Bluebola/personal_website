import type { YearMonth } from './types.ts'

export interface Job {
  org: string
  role: string
  start: YearMonth
  end: YearMonth | 'present'
  summary: string
  highlights: string[]
}

export const experience: Job[] = [
  {
    org: 'Placeholder Labs',
    role: 'Software Engineering Intern',
    start: '2026-06',
    end: 'present',
    summary: 'Placeholder summary of the role.',
    highlights: ['Placeholder highlight one.', 'Placeholder highlight two.'],
  },
  {
    org: 'Example University',
    role: 'Teaching Assistant',
    start: '2025-09',
    end: '2026-05',
    summary: 'Placeholder summary of the role.',
    highlights: ['Placeholder highlight.'],
  },
]
