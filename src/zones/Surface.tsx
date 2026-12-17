import { Sky } from '../art/Sky.tsx'
import { profile } from '../content/profile.ts'
import { GlitchTitle } from '../ui/GlitchTitle.tsx'

export function Surface() {
  return (
    <>
      <Sky />
      <GlitchTitle>{profile.name}</GlitchTitle>
      <p>{profile.tagline}</p>
      <a href="#shallows">Begin descent ▼</a>
    </>
  )
}
