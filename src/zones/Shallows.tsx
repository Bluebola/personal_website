import { about as aboutContent, type About } from '../content/about.ts'
import { Panel } from '../ui/Panel.tsx'
import styles from './Shallows.module.css'

export function Shallows({ about = aboutContent }: { about?: About }) {
  const { portrait } = about
  return (
    <Panel>
      <div className={styles.bio}>
        {portrait && (
          <img
            className={styles.portrait}
            src={portrait.src}
            alt={portrait.alt}
            width={portrait.width}
            height={portrait.height}
            loading="lazy"
            decoding="async"
          />
        )}
        <div className={styles.text}>
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
    </Panel>
  )
}
