import { Link } from 'react-router-dom'
import { ArrowRight, NotebookPen } from 'lucide-react'
import { useState } from 'react'
import { chapters, months, chapterPath, monthPath } from '../data/course'
import { lessons } from '../data/lessons'
import { Achievements } from '../components/Rewards'
import { Bar, Ring } from '../components/Progress'
import { useStudy } from '../store/study'
import { overall, countDone } from '../store/records'

export function Progress() {
  const { completed, scores } = useStudy()
  return (
    <>
      <section className="card row wrap">
        <Ring value={overall(completed)} />
        <div className="grow stack">
          <h2>AI Engineering</h2>
          <p>
            {countDone(completed)} of 16 chapters complete ·{' '}
            {
              Object.values(scores).filter((attempts) => attempts.some((score) => score >= 4))
                .length
            }{' '}
            quizzes passed
          </p>
          <Bar value={overall(completed)} />
        </div>
      </section>
      <section className="card stack">
        <h2>Monthly progress</h2>
        {months.map((m, i) => (
          <Link className="block" key={m.name} to={monthPath(i)}>
            <div className="spread mb-2">
              <span>
                {m.name} · {m.title}
              </span>
              <span className="row">
                {overall(completed, i)}% <ArrowRight size={16} />
              </span>
            </div>
            <Bar value={overall(completed, i)} />
          </Link>
        ))}
      </section>
      <Achievements />
    </>
  )
}

export function NoteBox({ topicKey, name }: { topicKey: string; name: string }) {
  const { notes, note } = useStudy()
  return (
    <label className="block">
      <span className="row mb-2">
        <NotebookPen size={18} />
        Notes on {name}
      </span>
      <textarea
        className="field"
        maxLength={10000}
        rows={3}
        value={notes[topicKey]?.text ?? ''}
        onChange={(e) => note(topicKey, e.target.value)}
        placeholder="What clicked? What do you want to revisit?"
      />
    </label>
  )
}

export function Notebook() {
  const { notes } = useStudy()
  const [search, setSearch] = useState('')
  const list = chapters
    .flatMap((c) => lessons[c.id].topics.map((t, i) => ({ c, t, key: c.id + '.' + i })))
    .filter(
      ({ key, c, t }) =>
        notes[key] &&
        [c.title, t.name, notes[key].text].join(' ').toLowerCase().includes(search.toLowerCase()),
    )
    .sort((a, b) => notes[b.key].updated.localeCompare(notes[a.key].updated))
  return (
    <>
      <section className="card stack">
        <h2>Topic notes</h2>
        <p className="muted">Notes save as you type. Clear a note in its chapter to remove it.</p>
        <input
          type="search"
          className="field"
          aria-label="Search notes"
          placeholder="Search notes, topics or chapters"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </section>
      {!list.length && (
        <section className="card stack">
          <p>
            {search
              ? 'No matching notes.'
              : 'Open a topic in any chapter to start your first note.'}
          </p>
          <Link to="/roadmap" className="link">
            Browse chapters <ArrowRight size={16} />
          </Link>
        </section>
      )}
      {list.map(({ key, c, t }) => (
        <section className="card stack" key={key}>
          <Link className="link" to={chapterPath(c.id) + '?topic=' + key}>
            {c.title} <ArrowRight size={15} />
          </Link>
          <h3>{t.name}</h3>
          <p className="whitespace-pre-wrap">{notes[key].text}</p>
          <small className="muted">
            Last edited {new Date(notes[key].updated).toLocaleString()} ·{' '}
            <Link className="link" to={chapterPath(c.id) + '?topic=' + key}>
              Edit in chapter
            </Link>
          </small>
        </section>
      ))}
    </>
  )
}
