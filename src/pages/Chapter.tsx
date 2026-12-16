import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { NoteBox } from './Progress'
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Search,
  CheckCircle2,
  ChevronRight,
  Circle,
  Workflow,
} from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { chapterPath, chapters, months, monthPath } from '../data/course'
import { activities, lessons } from '../data/lessons'
import { videos } from '../data/videos'
import { examples } from '../data/examples'
import { percentage, useStudy } from '../store/study'
import { Bar } from '../components/Progress'
import { visualPath } from '../visuals/catalog'
import '../styles/lesson.css'

function Explain({ conceptKey, name }: { conceptKey: string; name: string }) {
  return (
    <Link
      className="secondary"
      to={visualPath(conceptKey)}
      aria-label={'Visual Explanation for ' + name}
    >
      <Workflow /> Visual Explanation
    </Link>
  )
}

function Quiz({ id }: { id: number }) {
  const { grade, scores } = useStudy()
  const questions = lessons[id].quiz
  const [answers, setAnswers] = useState<Record<number, boolean>>({})
  const [score, setScore] = useState<number>()
  const attempts = scores[id] ?? []
  function check() {
    const count = questions.filter(([, correct], i) => correct === answers[i]).length
    setScore(count)
    grade(id, count)
  }
  return (
    <section className="card stack" id={id + '.quiz'}>
      <h2>Quick quiz · 0.5h</h2>
      <p>
        Choose true or false. Score 4 out of 5 to pass.{' '}
        {attempts.length > 0 &&
          'Best score ' + Math.max(...attempts) + '/5 · ' + attempts.length + ' attempts'}
      </p>
      {questions.map(([q, right, why], i) => (
        <fieldset key={q}>
          <legend>
            {i + 1}. {q}
          </legend>
          <div className="row my-2">
            {[true, false].map((a) => (
              <button
                key={String(a)}
                disabled={score !== undefined}
                aria-pressed={answers[i] === a}
                className={answers[i] === a ? 'primary' : 'secondary'}
                onClick={() => setAnswers({ ...answers, [i]: a })}
              >
                {a ? 'True' : 'False'}
              </button>
            ))}
          </div>
          {score !== undefined && (
            <p className="muted">
              <strong>{answers[i] === right ? 'Correct.' : 'Try again.'}</strong> {why}
            </p>
          )}
        </fieldset>
      ))}
      <div aria-live="polite">
        {score !== undefined ? (
          <div className="spread wrap">
            <b>
              {score}/5 · {score >= 4 ? 'Passed!' : 'Review the explanations and retry.'}
            </b>
            <button
              className="secondary"
              onClick={() => {
                setAnswers({})
                setScore(undefined)
                document.getElementById(id + '.quiz')?.scrollIntoView()
              }}
            >
              Retry
            </button>
          </div>
        ) : (
          <button className="primary" disabled={Object.keys(answers).length !== 5} onClick={check}>
            Check answers
          </button>
        )}
      </div>
    </section>
  )
}

export function ChapterPage() {
  const id = Number(useParams().id)
  const chapter = chapters[id - 1]
  const lesson = lessons[id]
  const [query] = useSearchParams()
  const target = query.get('topic')
  useEffect(() => {
    if (target)
      requestAnimationFrame(() =>
        document.getElementById(target)?.scrollIntoView({ block: 'center' }),
      )
  }, [target])
  const { completed, toggle, viewed } = useStudy()
  if (!chapter || !lesson) return <Navigate to="/roadmap" replace />
  const items = activities(id)
  const progress = percentage(id, completed)
  function mark(key: string) {
    const done = completed.includes(key)
    return (
      <button
        className={done ? 'secondary' : 'primary'}
        aria-pressed={done}
        onClick={() => toggle(key)}
      >
        {done ? (
          <>
            <CheckCircle2 />
            Completed
          </>
        ) : (
          <>
            <Circle />
            Mark as done
          </>
        )}
      </button>
    )
  }
  return (
    <>
      <Link className="link" to={monthPath(chapter.month)}>
        <ArrowLeft size={17} />
        {months[chapter.month].name} · Week {chapter.week}
      </Link>
      <section className="card stack">
        <div className="spread wrap">
          <span className="pill">Chapter {id} · 8 hours</span>
          <b>{progress}% complete</b>
        </div>
        <div className="spread wrap">
          <h2>{chapter.title}</h2>
          <Explain conceptKey={String(id)} name={chapter.title} />
        </div>
        <p>{chapter.goal}</p>
        <Bar value={progress} />
      </section>
      <div>
        <h2>Topics</h2>
        <p className="muted mt-2">
          Choose either video and skip to the relevant section. The estimate includes practice. A
          worked example follows the topics.
        </p>
      </div>
      {lesson.topics.map((t, i) => (
        <details
          id={items[i].key}
          className="card lesson"
          key={t.name}
          open={target ? target === items[i].key : i === 0}
        >
          <summary className="topic-heading spread wrap">
            <span>
              <ChevronRight className="inline-block" size={19} aria-hidden="true" /> {i + 1}.{' '}
              {t.name} {completed.includes(items[i].key) && '✓'}
              {viewed.includes(items[i].key) && <span className="pill">Viewed</span>}
              <span className="pill">
                {t.method} · {t.hours}h
              </span>
            </span>
            <Explain conceptKey={items[i].key} name={t.name} />
          </summary>
          <div className="stack mt-5">
            <div className="spread wrap">
              <h3>{t.subtopic}</h3>
              <Explain conceptKey={items[i].key + '.sub'} name={t.subtopic} />
            </div>
            <p>{t.learn}</p>
            <div>
              {t.resources.map((key) => {
                const [video, title, channel] = videos[key]
                return (
                  <div className="resource" key={key}>
                    <div>
                      <a
                        className="video"
                        href={'https://www.youtube.com/watch?v=' + video}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {title} <ExternalLink size={14} />
                      </a>
                      <small className="muted block">{channel}</small>
                    </div>
                    <a
                      className="link"
                      target="_blank"
                      rel="noreferrer"
                      href={
                        'https://www.youtube.com/results?search_query=' +
                        encodeURIComponent(title + ' ' + channel)
                      }
                    >
                      <Search size={15} />
                      YouTube search
                    </a>
                  </div>
                )
              })}
            </div>
            <NoteBox topicKey={items[i].key} name={t.name} />
            <div>{mark(items[i].key)}</div>
          </div>
        </details>
      ))}
      <details className="card lesson">
        <summary>Worked example · {examples[id][0]}</summary>
        <pre className="my-4 p-4 overflow-auto rounded-xl bg-[var(--soft)]" tabIndex={0}>
          <code>{examples[id][1]}</code>
        </pre>
        <p>{examples[id][2]}</p>
      </details>
      <section className="card stack" id={id + '.practice'}>
        <h2>Practice task · 0.5h</h2>
        <p>{lesson.practice}</p>
        <div>{mark(id + '.practice')}</div>
      </section>
      <section className="card stack" id={id + '.project'}>
        <h2>{chapter.project} · 1.5h</h2>
        <p>{lesson.project}</p>
        <div>{mark(id + '.project')}</div>
      </section>
      <Quiz id={id} />
      <Link className="link" to={'/review/' + id}>
        Reflect on this learning week <ArrowRight size={16} />
      </Link>
      <section className="card">
        <h2>Completion checklist</h2>
        {items.map((item) => (
          <div className="row mt-3" key={item.key}>
            {completed.includes(item.key) ? (
              <CheckCircle2 aria-label="Done" color="var(--good)" />
            ) : (
              <Circle aria-label="Pending" color="var(--muted)" />
            )}
            {item.name}
          </div>
        ))}
      </section>
      <div className="spread wrap">
        <Link className="secondary" to={id > 1 ? chapterPath(id - 1) : '/roadmap'}>
          <ArrowLeft />
          {id > 1 ? 'Previous' : 'Roadmap'}
        </Link>
        <Link className="primary" to={id < 16 ? chapterPath(id + 1) : '/capstone'}>
          {id < 16 ? 'Next chapter' : 'Capstone'} <ArrowRight />
        </Link>
      </div>
    </>
  )
}
