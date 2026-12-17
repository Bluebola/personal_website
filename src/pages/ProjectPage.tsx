import { Link, useParams } from 'react-router'
import { findProject } from '../content/projects.ts'

export default function ProjectPage() {
  const project = findProject(useParams().slug)

  if (!project) {
    return (
      <main>
        <h1>Nothing down here</h1>
        <Link to="/">Back to the surface</Link>
      </main>
    )
  }

  return (
    <main>
      <h1>{project.title}</h1>
      <p>{project.summary}</p>
      <Link to="/#deep">▲ Resurface</Link>
    </main>
  )
}
