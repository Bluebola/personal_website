import { contact } from '../content/contact.ts'

export function Seafloor() {
  return (
    <ul>
      <li>
        <a href={`mailto:${contact.email}`}>{contact.email}</a>
      </li>
      <li>
        <a href={contact.github}>GitHub</a>
      </li>
      <li>
        <a href={contact.linkedin}>LinkedIn</a>
      </li>
      <li>
        <a href={contact.resumeUrl}>Résumé</a>
      </li>
    </ul>
  )
}
