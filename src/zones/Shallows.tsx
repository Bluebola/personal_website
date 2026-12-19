import { about as aboutContent, type About } from '../content/about.ts'
import { Panel } from '../ui/Panel.tsx'
import styles from './Shallows.module.css'

export function Shallows({ about = aboutContent }: { about?: About }) {
  const { portrait } = about
  const [lead, ...rest] = about.paragraphs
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
          <p className="eyebrow">About</p>
          {lead && <p className={styles.lead}>{lead}</p>}
          {rest.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
      {about.skills.length > 0 && (
        <>
          <hr className="rule" />
          <dl className={styles.skills}>
            {about.skills.map((group) => (
              <div key={group.label} className={styles.group}>
                <dt className="eyebrow">{group.label}</dt>
                <dd>
                  <ul className="chips">
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}
      {about.awards.length > 0 && (
        <>
          <hr className="rule" />
          <p className="eyebrow">Awards and certifications</p>
          <ul className={`ticks ${styles.awards}`}>
            {about.awards.map((award) => (
              <li key={award}>{award}</li>
            ))}
          </ul>
        </>
      )}
    </Panel>
  )
}
