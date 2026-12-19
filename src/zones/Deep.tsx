import { projects as projectContent, type Project } from '../content/projects.ts'
import { ProjectCard } from '../ui/ProjectCard.tsx'
import styles from './Deep.module.css'

export function Deep({ projects = projectContent }: { projects?: readonly Project[] }) {
  return (
    <ul className={styles.grid}>
      {projects.map((project, i) => (
        <li key={project.slug}>
          <ProjectCard project={project} index={i} />
        </li>
      ))}
    </ul>
  )
}
