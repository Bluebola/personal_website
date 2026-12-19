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
    slug: 'auroramart',
    title: 'AuroraMart',
    summary: 'A full-stack e-commerce web app with a built-in recommendation service.',
    stack: ['Python', 'Django', 'scikit-learn'],
    links: { repo: 'https://github.com/Bluebola' },
    cover: { ...placeholderImage, alt: 'AuroraMart storefront' },
    detail: {
      problem: 'Build a complete online store: storefront, cart, checkout, and order tracking, with product recommendations.',
      role: 'Full-stack engineer, January 2026.',
      decisions: [
        'A modular Django 5.2 MVT architecture covering the whole purchase flow.',
        'Role-based access control with Django groups and Python decorators on every view.',
        'A scikit-learn decision tree recommender, lazily loaded and LRU-cached to keep pages fast.',
      ],
      screenshots: [placeholderImage],
    },
  },
  {
    slug: 'nusfriends',
    title: 'NUSFriends',
    summary: 'A mobile app for real-time messaging and social matching between NUS students.',
    stack: ['React Native', 'Expo', 'Supabase', 'AWS', 'Terraform'],
    links: { repo: 'https://github.com/Bluebola' },
    cover: { ...placeholderImage, alt: 'NUSFriends app screens' },
    detail: {
      problem: 'Help NUS students meet each other, with matching and real-time chat on iOS and Android.',
      role: 'Mobile and cloud engineer, August 2025.',
      decisions: [
        'One cross-platform codebase in React Native and Expo, with Supabase for realtime messaging.',
        'AWS infrastructure in Terraform: S3, CloudFront, Route53, and scoped IAM policies.',
        'GitHub Actions running unit and integration tests, Terraform deploys, and S3 sync.',
      ],
      screenshots: [placeholderImage],
    },
  },
]

export function findProject(slug: string | undefined): Project | undefined {
  return projects.find((project) => project.slug === slug)
}
