import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { chapters, months, chapterPath } from '../data/course'
import { lessons } from '../data/lessons'
import { currentChapter, duration, percentage } from '../store/records'
import { rewards } from '../store/rewards'
import { useStudy } from '../store/study'
import { Bar } from '../components/Progress'

const prompts = [
  'What did I learn this week?',
  'Which topics were difficult?',
  'What will I focus on next week?',
]
export function Review() {
  const state = useStudy()
  const { completed, goals, sessions, scores, reviews } = state
  const navigate = useNavigate()
  const id = Number(useParams().week)
  if (!chapters[id - 1]) return <Navigate replace to={'/review/' + currentChapter(completed).id} />
  const chapter = chapters[id - 1]
  const progress = percentage(id, completed)
  const topics = lessons[id].topics.filter((_, i) => completed.includes(id + '.' + i))
  const minutes = sessions.filter((s) => s.chapter === id).reduce((sum, s) => sum + s.minutes, 0)
  const weekGoals = Object.values(goals)
    .flat()
    .filter((g) => g.chapter === id)
  const attempts = scores[id] ?? []
  const stats = [
    ['Time studied', duration(minutes)],
    ['Topics completed', topics.length + ' / ' + lessons[id].topics.length],
    ['Goals achieved', weekGoals.filter((g) => g.done).length + ' / ' + weekGoals.length],
    ['Best quiz', attempts.length ? Math.max(...attempts) + ' / 5' : 'No attempts'],
    ['XP earned', rewards(state).perChapter[id]],
    ['Mini project', completed.includes(id + '.project') ? 'Complete' : 'Pending'],
  ]
  const answers = reviews[id] ?? ['', '', '']
  return (
    <>
      <section className="card stack">
        <label>
          Learning week
          <select
            value={id}
            className="field mt-2"
            onChange={(e) => navigate('/review/' + e.target.value)}
          >
            {chapters.map((c) => (
              <option key={c.id} value={c.id}>
                {months[c.month].name} · Week {c.week} · {c.title}
              </option>
            ))}
          </select>
        </label>
        <div className="spread">
          <h2>{chapter.title}</h2>
          <span className="pill">{progress}%</span>
        </div>
        <Bar value={progress} />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {stats.map(([label, value]) => (
            <div key={label} className="p-4 rounded-2xl bg-[var(--soft)]">
              <small className="muted">{label}</small>
              <h3>{value}</h3>
            </div>
          ))}
        </div>
        <p className="muted">
          Goals and focus sessions belong to the first unfinished chapter when you start them. Each
          chapter is one learning week.
        </p>
        {!!topics.length && <p>Completed topics · {topics.map((t) => t.name).join(', ')}</p>}
        <Link className="link" to={chapterPath(id)}>
          Revisit chapter <ArrowRight size={15} />
        </Link>
      </section>
      <section className="card stack">
        <h2>My reflections</h2>
        {prompts.map((q, i) => (
          <label key={q}>
            {q}
            <textarea
              className="field mt-2"
              maxLength={10000}
              rows={3}
              value={answers[i]}
              onChange={(e) => {
                const next = [...answers]
                next[i] = e.target.value
                useStudy.setState({ reviews: { ...reviews, [id]: next } })
              }}
            />
          </label>
        ))}
        <p className="muted">Your answers save as you type.</p>
      </section>
    </>
  )
}
