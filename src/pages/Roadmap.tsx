import { Link, Navigate, useParams } from 'react-router-dom'
import {
  Sprout,
  MountainSnow,
  FlaskConical,
  Rocket,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  Check,
} from 'lucide-react'
import { months, chapters, chapterPath, monthPath, type Chapter } from '../data/course'
import { Bar } from '../components/Progress'
import { useStudy, percentage } from '../store/study'
import { overall, currentChapter } from '../store/records'
import '../styles/roadmap.css'

const symbols = [Sprout, MountainSnow, FlaskConical, Rocket]

export function MonthTiles() {
  return (
    <div className="tiles">
      {months.map(({ name }, i) => {
        const Icon = symbols[i]
        return (
          <Link key={name} className={'land zone' + i} to={monthPath(i)}>
            <Icon size={30} />
            {name}
          </Link>
        )
      })}
    </div>
  )
}

export function Roadmap({ single = false }: { single?: boolean }) {
  const month = Number(useParams().month) - 1
  const done = useStudy((s) => s.completed)
  const active = currentChapter(done).id
  const progress = (c: Chapter) => percentage(c.id, done)
  if (single && !months[month]) return <Navigate to="/roadmap" replace />
  return (
    <>
      {single && (
        <Link className="link" to="/roadmap">
          <ArrowLeft size={16} /> All four months
        </Link>
      )}
      {months.map((m, i) => {
        if (single && i !== month) return null
        const Icon = symbols[i]
        const segment = chapters.filter((c) => c.month === i)
        const value = overall(done, i)
        return (
          <section className={'card route ' + (value === 100 ? 'complete-month' : '')} key={m.name}>
            <div className={'land spread wrap zone' + i}>
              <div className="row">
                <Icon size={34} />
                <div>
                  <small>
                    {m.name} · {m.land}
                  </small>
                  <h2>{m.title}</h2>
                </div>
              </div>
              {!single && (
                <Link to={monthPath(i)} className="row" aria-label={'Open ' + m.name}>
                  Month overview <ArrowRight size={17} />
                </Link>
              )}
            </div>
            <p className="mt-4">{m.outcome}</p>
            <div className="row my-4">
              <div className="grow">
                <Bar value={value} />
              </div>
              <strong>{value}%</strong>
            </div>
            <div className="path">
              {segment.map((c) => (
                <Link
                  key={c.id}
                  to={chapterPath(c.id)}
                  aria-current={active === c.id && progress(c) !== 100 ? 'step' : undefined}
                  className={'stop ' + (progress(c) === 100 ? 'finished' : '')}
                >
                  <span className="node">{progress(c) === 100 ? <Check /> : c.id}</span>
                  <div className="grow">
                    <small className="muted">
                      Week {c.week} · 8 hours
                      {active === c.id && progress(c) !== 100 ? ' · Current' : ''}
                    </small>
                    <h3>{c.title}</h3>
                    {single && <p className="muted mt-2">{c.goal}</p>}
                    <div className="row mt-2">
                      <div className="grow">
                        <Bar value={progress(c)} />
                      </div>
                      <small>{progress(c)}%</small>
                    </div>
                  </div>
                  <ChevronRight size={18} />
                </Link>
              ))}
            </div>
          </section>
        )
      })}
    </>
  )
}
