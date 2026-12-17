import { about } from '../content/about.ts'
import { Panel } from '../ui/Panel.tsx'

export function Shallows() {
  return (
    <Panel>
      {about.paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </Panel>
  )
}
