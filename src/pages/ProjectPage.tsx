import type { CSSProperties } from 'react'
import { Link, useParams } from 'react-router'
import { findProject } from '../content/projects.ts'
import { zones } from '../content/zones.ts'
import styles from './ProjectPage.module.css'

// The detail pages sit in the Deep zone, so they take its colors from zones.ts.
const deep = zones.find((zone) => zone.id === 'deep')!
const deepWater = { '--water': deep.water, '--accent': deep.accent } as CSSProperties

export default function ProjectPage() {
  const project = findProject(useParams().slug)

  if (!project) {
    return (
      <main className={styles.page} style={deepWater}>
        <div className={styles.column}>
          <h1>Nothing down here</h1>
          <Link className={styles.link} to="/">
            Back to the surface
          </Link>
        </div>
      </main>
    )
  }

  const { detail, links } = project

  return (
    <main className={styles.page} style={deepWater}>
      <div className={styles.column}>
        <Link className={styles.link} to="/#deep">
          ▲ Resurface
        </Link>
        <h1>{project.title}</h1>
        <p>{project.summary}</p>

        <ul className={styles.stack} aria-label="Stack">
          {project.stack.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>

        {(links.repo || links.demo) && (
          <ul className={styles.links} aria-label="Links">
            {links.repo && (
              <li>
                <a className={styles.link} href={links.repo}>
                  Source
                </a>
              </li>
            )}
            {links.demo && (
              <li>
                <a className={styles.link} href={links.demo}>
                  Live demo
                </a>
              </li>
            )}
          </ul>
        )}

        <h2>Problem</h2>
        <p>{detail.problem}</p>

        <h2>Role</h2>
        <p>{detail.role}</p>

        <h2>Decisions</h2>
        <ul>
          {detail.decisions.map((decision) => (
            <li key={decision}>{decision}</li>
          ))}
        </ul>

        {detail.screenshots.length > 0 && (
          <>
            <h2>Screenshots</h2>
            <div className={styles.screenshots}>
              {detail.screenshots.map((shot, index) => (
                <img
                  key={`${shot.src}-${index}`}
                  className={styles.screenshot}
                  src={shot.src}
                  alt={shot.alt}
                  width={shot.width}
                  height={shot.height}
                  loading="lazy"
                  decoding="async"
                />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  )
}
