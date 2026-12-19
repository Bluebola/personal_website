import { contact as contactContent, type Contact } from '../content/contact.ts'
import styles from './Seafloor.module.css'

const external = { target: '_blank', rel: 'noopener noreferrer' } as const

export function Seafloor({ contact = contactContent }: { contact?: Contact }) {
  const tiles = [
    { label: 'Email', text: contact.email, href: `mailto:${contact.email}`, props: {} },
    { label: 'GitHub', text: 'GitHub', href: contact.github, props: external },
    { label: 'LinkedIn', text: 'LinkedIn', href: contact.linkedin, props: external },
    { label: 'Résumé', text: 'Résumé (PDF)', href: contact.resumeUrl, props: { download: true } },
  ]
  return (
    <ul className={styles.links}>
      {tiles.map((tile) => (
        <li key={tile.label}>
          <a className={styles.tile} href={tile.href} {...tile.props}>
            <span className="eyebrow" aria-hidden="true">
              {tile.label}
            </span>
            <span className={styles.value}>{tile.text}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
