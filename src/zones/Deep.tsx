import { projects } from '../content/projects.ts'
import { ProjectCard } from '../ui/ProjectCard.tsx'

export function Deep() {
  return (
    <div>
      {projects.map((project) => (
        <ProjectCard key={project.slug} project={project} />
      ))}
    </div>
  )
}
