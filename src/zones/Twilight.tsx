import { experience, type Job } from '../content/experience.ts'
import type { YearMonth } from '../content/types.ts'
import styles from './Twilight.module.css'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function formatMonth(value: YearMonth) {
  const [year, month] = value.split('-')
  return `${MONTHS[Number(month) - 1]} ${year}`
}

// 'present' sorts after every real month, so the current job comes first.
function sortKey(value: YearMonth | 'present') {
  return value === 'present' ? '9999-99' : value
}

function newestFirst(a: Job, b: Job) {
  return sortKey(b.end).localeCompare(sortKey(a.end)) || b.start.localeCompare(a.start)
}

export function Twilight({ jobs = experience }: { jobs?: readonly Job[] }) {
  const ordered = [...jobs].sort(newestFirst)
  return (
    <ol className={styles.timeline}>
      {ordered.map((job) => (
        <li key={`${job.org}-${job.start}`} className={styles.job}>
          <h3 className={styles.role}>{job.role}</h3>
          <p className={styles.org}>{job.org}, {job.location}</p>
          <p className={styles.dates}>
            <time dateTime={job.start}>{formatMonth(job.start)}</time>
            {' – '}
            {job.end === 'present' ? 'Present' : <time dateTime={job.end}>{formatMonth(job.end)}</time>}
          </p>
          <p>{job.summary}</p>
          <ul className={styles.highlights}>
            {job.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}
