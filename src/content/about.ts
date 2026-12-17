import type { ImageRef } from './types.ts'

export interface About {
  paragraphs: string[]
  portrait?: ImageRef
}

export const about: About = {
  paragraphs: [
    'Placeholder bio, first paragraph. Who you are and what you study.',
    'Placeholder bio, second paragraph. What you like building.',
  ],
}
