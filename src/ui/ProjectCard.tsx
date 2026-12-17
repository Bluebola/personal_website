import { Link } from 'react-router'
import type { Project } from '../content/projects.ts'

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article>
      <h3>
        <Link to={`/projects/${project.slug}`}>{project.title}</Link>
      </h3>
      <p>{project.summary}</p>
      <p>{project.stack.join(', ')}</p>
    </article>
  )
}
