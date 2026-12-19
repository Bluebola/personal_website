import { experience, isIncoming, type Job } from '../content/experience.ts'
import { CardDeck } from '../ui/CardDeck.tsx'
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

function Dates({ job }: { job: Job }) {
  return (
    <>
      <time dateTime={job.start}>{formatMonth(job.start)}</time>
      {' – '}
      {job.end === 'present' ? 'Present' : <time dateTime={job.end}>{formatMonth(job.end)}</time>}
    </>
  )
}

// One dive log entry: a header strip, the company, labelled fields, then what happened down there.
function JobCard({ job, log }: { job: Job; log: number }) {
  const incoming = isIncoming(job)
  return (
    <article className={styles.job}>
      <header className={styles.strip}>
        <span className="eyebrow">Dive log · {String(log).padStart(2, '0')}</span>
        <span className={incoming ? styles.incoming : styles.logged}>{incoming ? 'Incoming' : 'Logged'}</span>
      </header>
      <h3 className={styles.org}>{job.org}</h3>
      <dl className={styles.fields}>
        <div className={styles.wide}>
          <dt className="eyebrow">Role</dt>
          <dd>{job.role}</dd>
        </div>
        <div>
          <dt className="eyebrow">Base</dt>
          <dd>{job.location}</dd>
        </div>
        <div>
          <dt className="eyebrow">Dates</dt>
          <dd className={styles.dates}>
            <Dates job={job} />
          </dd>
        </div>
      </dl>
      <hr className="rule" />
      <p className={styles.summary}>{job.summary}</p>
      {job.highlights.length > 0 && (
        <ul className={`ticks ${styles.highlights}`}>
          {job.highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      )}
      {incoming && job.highlights.length === 0 && (
        <div className={styles.awaiting} aria-hidden="true">
          <div className={styles.sonar} />
          <span className="eyebrow">Awaiting descent · {formatMonth(job.start)}</span>
        </div>
      )}
      {job.stack.length > 0 && (
        <ul className={`chips ${styles.stack}`} aria-label="Tech">
          {job.stack.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
      )}
    </article>
  )
}

export function Twilight({ jobs = experience }: { jobs?: readonly Job[] }) {
  const ordered = [...jobs].sort(newestFirst)
  return <CardDeck label="Experience" items={ordered} itemKey={(job) => `${job.org}-${job.start}`} render={(job) => <JobCard job={job} log={ordered.length - ordered.indexOf(job)} />} />
}
