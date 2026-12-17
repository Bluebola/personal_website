import type { ReactNode } from 'react'
import styles from './GlitchTitle.module.css'

export function GlitchTitle({ children }: { children: ReactNode }) {
  return <h1 className={styles.title}>{children}</h1>
}
