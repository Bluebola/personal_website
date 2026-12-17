import { cleanup, render, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import type { Project } from '../content/projects.ts'
import { projects as realProjects } from '../content/projects.ts'
import { Deep } from './Deep.tsx'

afterEach(cleanup)

const cover = { src: '/cover.svg', alt: 'Cover', width: 640, height: 360 }

function project(slug: string, title: string, links: Project['links'] = {}): Project {
  return {
    slug,
    title,
    summary: `${title} summary`,
    stack: ['Rust', 'WebGPU'],
    links,
    cover,
    detail: { problem: '', role: '', decisions: [], screenshots: [] },
  }
}

function renderDeep(projects?: readonly Project[]) {
  return render(
    <MemoryRouter>
      <Deep projects={projects} />
    </MemoryRouter>,
  )
}

test('renders one card per project, each titled link going to its detail page', () => {
  const { container } = renderDeep([project('kelp', 'Kelp Farm'), project('abyss', 'Abyss Map'), project('reef', 'Reef Log')])
  const cards = within(container).getAllByRole('article')
  expect(cards).toHaveLength(3)
  const hrefs = cards.map((card) => within(within(card).getByRole('heading', { level: 3 })).getByRole('link').getAttribute('href'))
  expect(hrefs).toEqual(['/projects/kelp', '/projects/abyss', '/projects/reef'])
  expect(within(cards[1]).getByRole('link', { name: 'Abyss Map' }).getAttribute('href')).toBe('/projects/abyss')
})

test('renders every project in projects.ts by default', () => {
  const { container } = renderDeep()
  const titles = within(container).getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
  expect(titles).toEqual(realProjects.map((p) => p.title))
})

test('repo and demo links open in a new tab without leaking the opener', () => {
  const { container } = renderDeep([project('reef', 'Reef Log', { repo: 'https://github.com/x/reef', demo: 'https://reef.example' })])
  const card = within(container).getByRole('article')
  const repo = within(card).getByRole('link', { name: /^Repo/ })
  const demo = within(card).getByRole('link', { name: /^Demo/ })
  expect(repo.getAttribute('href')).toBe('https://github.com/x/reef')
  expect(demo.getAttribute('href')).toBe('https://reef.example')
  for (const link of [repo, demo]) {
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toBe('noopener noreferrer')
  }
})

test('a project without links shows no repo or demo link', () => {
  const { container } = renderDeep([project('kelp', 'Kelp Farm')])
  const links = within(container).getAllByRole('link')
  expect(links.map((link) => link.textContent)).toEqual(['Kelp Farm'])
})

test('shows the stack and a lazy, sized cover image', () => {
  const { container } = renderDeep([project('kelp', 'Kelp Farm')])
  const card = within(container).getByRole('article')
  expect(within(card).getByText('Rust')).toBeTruthy()
  expect(within(card).getByText('WebGPU')).toBeTruthy()
  const img = within(card).getByRole('img', { name: 'Cover' })
  expect(img.getAttribute('src')).toBe('/cover.svg')
  expect(img.getAttribute('loading')).toBe('lazy')
  expect(img.getAttribute('width')).toBe('640')
  expect(img.getAttribute('height')).toBe('360')
})
