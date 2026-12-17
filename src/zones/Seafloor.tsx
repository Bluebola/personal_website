import { contact as contactContent, type Contact } from '../content/contact.ts'
import styles from './Seafloor.module.css'

const external = { target: '_blank', rel: 'noopener noreferrer' } as const

export function Seafloor({ contact = contactContent }: { contact?: Contact }) {
  return (
    <ul className={styles.links}>
      <li>
        <a href={`mailto:${contact.email}`}>{contact.email}</a>
      </li>
      <li>
        <a href={contact.github} {...external}>
          GitHub
        </a>
      </li>
      <li>
        <a href={contact.linkedin} {...external}>
          LinkedIn
        </a>
      </li>
      <li>
        <a href={contact.resumeUrl} download>
          Résumé (PDF)
        </a>
      </li>
    </ul>
  )
}
