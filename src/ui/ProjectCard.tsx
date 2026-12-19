import { Link } from 'react-router'
import type { Project } from '../content/projects.ts'
import styles from './ProjectCard.module.css'

function ExternalLink({ href, label }: { href: string; label: string }) {
  return (
    <a className={styles.external} href={href} target="_blank" rel="noopener noreferrer">
      {label} <span aria-hidden="true">↗</span>
      <span className={styles.srOnly}> (opens in a new tab)</span>
    </a>
  )
}

export function ProjectCard({ project, index = 0 }: { project: Project; index?: number }) {
  const { cover, links } = project
  return (
    <article className={styles.card} data-cursor="grow">
      <img
        className={styles.cover}
        src={cover.src}
        alt={cover.alt}
        width={cover.width}
        height={cover.height}
        loading="lazy"
        decoding="async"
      />
      <p className="eyebrow">Specimen · {String(index + 1).padStart(2, '0')}</p>
      <h3 className={styles.title}>
        <Link className={styles.titleLink} to={`/projects/${project.slug}`}>
          {project.title}
        </Link>
      </h3>
      <p className={styles.summary}>{project.summary}</p>
      <ul className="chips" aria-label="Stack">
        {project.stack.map((tech) => (
          <li key={tech}>{tech}</li>
        ))}
      </ul>
      {(links.repo || links.demo) && (
        <p className={styles.links}>
          {links.repo && <ExternalLink href={links.repo} label="Repo" />}
          {links.demo && <ExternalLink href={links.demo} label="Demo" />}
        </p>
      )}
    </article>
  )
}
