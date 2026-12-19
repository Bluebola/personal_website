import type { YearMonth } from './types.ts'

export interface Job {
  org: string
  role: string
  location: string
  start: YearMonth
  end: YearMonth | 'present'
  summary: string
  highlights: string[]
  stack: string[]
}

export const experience: Job[] = [
  {
    org: 'Goldman Sachs',
    role: 'Engineering Summer Analyst',
    location: 'Singapore',
    start: '2027-05',
    end: '2027-08',
    summary: 'Incoming engineering summer analyst.',
    highlights: [],
    stack: [],
  },
  {
    org: 'TikTok',
    role: 'Backend Engineer Intern',
    location: 'Singapore',
    start: '2027-01',
    end: '2027-05',
    summary: 'Incoming backend engineer intern.',
    highlights: [],
    stack: [],
  },
  {
    org: 'GovTech',
    role: 'Backend Engineer Intern',
    location: 'Singapore',
    start: '2026-01',
    end: '2026-07',
    summary: 'Built the backend for a government operations portal.',
    highlights: [
      'REST APIs for maintenance notice management, cutting operation time by about 60%.',
      'RBAC on top of Azure AD, decoupling identity from access control.',
      'Redis caching for permissions and notices, cutting average response times by about 65%.',
      'Multi-environment Azure infrastructure in Terraform with containerised CI/CD.',
      'A Jira to Claude Code MCP pipeline that turns requirements into tickets and implements labelled ones end to end.',
    ],
    stack: ['Node.js', 'Express', 'Prisma', 'Azure SQL', 'Redis', 'Terraform'],
  },
  {
    org: 'Sheares Web',
    role: 'Full Stack Software Developer',
    location: 'Singapore',
    start: '2024-08',
    end: '2026-01',
    summary: 'Built the intranet for NUS Sheares Hall in a five-person Agile team, used by 500+ residents.',
    highlights: [
      'A Gale–Shapley CCA allocation engine for ~3,000 rankings across 30+ CCAs, saving ~30 man-hours a semester.',
      'AWS infrastructure in Terraform: Lambda, S3, and containerised ECS services.',
    ],
    stack: ['React', 'Node.js', 'Express', 'Firebase', 'Supabase', 'AWS'],
  },
  {
    org: 'Keppel Ltd',
    role: 'IT Cloud Governance Intern',
    location: 'Singapore',
    start: '2025-05',
    end: '2025-08',
    summary: 'Assessed the cloud security of SaaS providers.',
    highlights: [
      'Reviewed AWS and Azure architecture, encryption, and ISO 27001 and 27017 certifications.',
      'Automated risk register reporting in Python across 3 audit cycles, cutting manual effort by about 70%.',
    ],
    stack: ['Python', 'pandas', 'AWS', 'Azure'],
  },
]

// A job that has not started yet, compared by month.
export function isIncoming(job: Job, today = new Date()) {
  const now = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
  return job.start > now
}
