import { experience } from '../content/experience.ts'

export function Twilight() {
  return (
    <ol>
      {experience.map((job) => (
        <li key={`${job.org}-${job.start}`}>
          {job.role}, {job.org} ({job.start} to {job.end})
        </li>
      ))}
    </ol>
  )
}
