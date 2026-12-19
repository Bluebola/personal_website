import type { ImageRef } from './types.ts'

export interface About {
  paragraphs: string[]
  // Short labelled lists under the bio, such as skills and awards.
  facts?: { label: string; items: string[] }[]
  portrait?: ImageRef
}

export const about: About = {
  paragraphs: [
    "I'm Timothy, an Information Systems student at the National University of Singapore. I like building the parts of software people never see: APIs, data, and the cloud they run on.",
    'Away from the keyboard I play floorball as vice-captain of the Sheares Hall team and edit videos for Sheares Hall Media.',
  ],
  facts: [
    { label: 'Languages', items: ['Python', 'Java', 'JavaScript', 'TypeScript', 'SQL'] },
    { label: 'Frameworks', items: ['React', 'React Native', 'Node.js', 'Express', 'Django', 'Prisma', 'Tailwind CSS'] },
    { label: 'Cloud and DevOps', items: ['Azure', 'AWS', 'Docker', 'Terraform', 'GitLab CI/CD'] },
    { label: 'Data', items: ['MSSQL', 'MongoDB', 'Firebase', 'Supabase'] },
    {
      label: 'Awards',
      items: [
        'AWS Certified Solutions Architect – Associate',
        'Top Student, IS2218 Digital Platforms for Business',
        'Finalist, NUS Fintech Summit 2026 Hackathon',
        'GPA 4.84 / 5.0, First Class Honours',
      ],
    },
  ],
}
