import type { ImageRef } from './types.ts'

export interface Project {
  slug: string
  title: string
  summary: string
  stack: string[]
  links: { repo?: string; demo?: string }
  cover: ImageRef
  detail: {
    problem: string
    role: string
    decisions: string[]
    screenshots: ImageRef[]
  }
}

const placeholderImage: ImageRef = {
  src: '/content/placeholder.svg',
  alt: 'Placeholder screenshot',
  width: 640,
  height: 360,
}

export const projects: Project[] = [
  {
    slug: 'sonar-sim',
    title: 'Sonar Sim',
    summary: 'Placeholder project summary.',
    stack: ['TypeScript', 'React'],
    links: { repo: 'https://github.com/example/sonar-sim' },
    cover: placeholderImage,
    detail: {
      problem: 'Placeholder problem statement.',
      role: 'Placeholder role.',
      decisions: ['Placeholder decision one.', 'Placeholder decision two.'],
      screenshots: [placeholderImage],
    },
  },
  {
    slug: 'tide-tables',
    title: 'Tide Tables',
    summary: 'Placeholder project summary.',
    stack: ['Python', 'FastAPI'],
    links: { repo: 'https://github.com/example/tide-tables', demo: 'https://example.com' },
    cover: placeholderImage,
    detail: {
      problem: 'Placeholder problem statement.',
      role: 'Placeholder role.',
      decisions: ['Placeholder decision.'],
      screenshots: [placeholderImage],
    },
  },
]

export function findProject(slug: string | undefined): Project | undefined {
  return projects.find((project) => project.slug === slug)
}
