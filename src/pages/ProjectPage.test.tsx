import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import { projects } from '../content/projects.ts'
import ProjectPage from './ProjectPage.tsx'

afterEach(cleanup)

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/projects/:slug" element={<ProjectPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

for (const project of projects) {
  test(`/projects/${project.slug} shows that project's detail from projects.ts`, () => {
    renderAt(`/projects/${project.slug}`)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(project.title)
    for (const text of [project.detail.problem, project.detail.role, ...project.detail.decisions, ...project.stack]) {
      expect(screen.getByText(text)).toBeTruthy()
    }
    const hrefs = screen.getAllByRole('link').map((link) => link.getAttribute('href'))
    for (const url of Object.values(project.links)) expect(hrefs).toContain(url)
    const shots = screen.getAllByRole('img')
    expect(shots).toHaveLength(project.detail.screenshots.length)
    project.detail.screenshots.forEach((shot, i) => {
      expect(shots[i].getAttribute('alt')).toBe(shot.alt)
      expect(shots[i].getAttribute('width')).toBe(String(shot.width))
      expect(shots[i].getAttribute('height')).toBe(String(shot.height))
      expect(shots[i].getAttribute('loading')).toBe('lazy')
    })
    expect(screen.getByRole('link', { name: '▲ Resurface' }).getAttribute('href')).toBe('/#deep')
    expect(screen.queryByText('Nothing down here')).toBeNull()
  })
}

test('only links that exist in the data are shown', () => {
  const repoOnly = projects.find((project) => project.links.repo && !project.links.demo)!
  renderAt(`/projects/${repoOnly.slug}`)
  expect(screen.queryByRole('link', { name: 'Live demo' })).toBeNull()
  expect(screen.getByRole('link', { name: 'Source' }).getAttribute('href')).toBe(repoOnly.links.repo)
})

test('an unknown slug shows the not-found page with a link home', () => {
  renderAt('/projects/nope')
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Nothing down here')
  expect(screen.getByRole('link', { name: 'Back to the surface' }).getAttribute('href')).toBe('/')
  expect(screen.queryByRole('link', { name: '▲ Resurface' })).toBeNull()
})
