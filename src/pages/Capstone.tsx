import { Link } from 'react-router-dom'
import { ArrowRight, Check } from 'lucide-react'
import { Bar } from '../components/Progress'
import { chapters, chapterPath } from '../data/course'
import { release } from '../data/release'
import { useStudy } from '../store/study'

export function Capstone() {
  const { completed, toggle } = useStudy()
  const count = release.filter((_, i) => completed.includes('release.' + i)).length
  return (
    <>
      <section className="card stack">
        <span className="pill justify-self-start">April · Developer application</span>
        <h2>RepoGuide</h2>
        <p>
          Help a developer ask a question about a project, read an answer grounded in its
          documentation and follow a citation to the original Markdown. Build this app in your own
          project, one week at a time.
        </p>
        {chapters.slice(12).map((c) => (
          <Link key={c.id} className="spread" to={chapterPath(c.id)}>
            <span>
              Week {c.week} · {c.project}
            </span>
            <ArrowRight size={18} />
          </Link>
        ))}
      </section>
      <section className="card">
        <div className="spread wrap mb-4">
          <h2>Production readiness</h2>
          <span className="pill">
            {count} / {release.length}
          </span>
        </div>
        <Bar value={Math.round((count / release.length) * 100)} />
        <p className="muted my-3">
          Check each item after testing it in RepoGuide. LovelyAI records your own assessment.
        </p>
        {release.map((name, i) => {
          const key = 'release.' + i
          const done = completed.includes(key)
          return (
            <button
              className={'task ' + (done ? 'done' : '')}
              key={key}
              aria-pressed={done}
              onClick={() => toggle(key)}
            >
              <span className="tick">
                <Check size={15} />
              </span>
              <span className="grow">{name}</span>
            </button>
          )
        })}
      </section>
    </>
  )
}
