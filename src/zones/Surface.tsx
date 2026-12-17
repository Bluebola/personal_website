import { Sky } from '../art/Sky.tsx'
import { profile } from '../content/profile.ts'
import { GlitchTitle } from '../ui/GlitchTitle.tsx'
import styles from './Surface.module.css'

export function Surface() {
  return (
    <div className={styles.surface}>
      <Sky />
      <GlitchTitle>{profile.name}</GlitchTitle>
      <p className={styles.tagline}>{profile.tagline}</p>
      <a className={styles.descend} href="#shallows">
        Begin descent ▼
      </a>
    </div>
  )
}
