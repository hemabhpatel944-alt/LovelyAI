import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  CirclePlay,
  Check,
  Clock3,
  BookText,
  CodeXml,
  Timer,
  RotateCcw,
  Plus,
  Trash2,
  ListChecks,
  ArrowRight,
} from 'lucide-react'
import { chapterPath, months } from '../data/course'
import { activities } from '../data/lessons'
import { clockState, currentChapter, duration, localDate } from '../store/records'
import { useStudy } from '../store/study'

export function useToday() {
  const [day, setDay] = useState(localDate)
  useEffect(() => {
    const id = setInterval(() => setDay(localDate()), 15000)
    return () => clearInterval(id)
  }, [])
  return day
}

export function TimerListener() {
  const deadline = useStudy((s) => s.timer.deadline)
  useEffect(() => {
    if (!deadline) return
    const finish = useStudy.getState().finishTimer
    const timeout = setTimeout(finish, Math.max(0, deadline - Date.now() + 5))
    document.addEventListener('visibilitychange', finish)
    return () => {
      clearTimeout(timeout)
      document.removeEventListener('visibilitychange', finish)
    }
  }, [deadline])
  return null
}

export function StudyTimer() {
  const timer = useStudy((s) => s.timer)
  const [now, setNow] = useState(Date.now)
  const { deadline, focus, minutes } = timer
  useEffect(() => {
    if (!deadline) return
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [deadline])
  const left = deadline ? Math.max(0, Math.ceil((deadline - now) / 1000)) : timer.seconds
  const update = (value: typeof timer) => useStudy.setState({ timer: value })
  function toggle() {
    const time = Date.now()
    setNow(time)
    if (deadline && deadline <= time) return useStudy.getState().finishTimer()
    const chapter =
      timer.seconds === minutes * 60 && !deadline
        ? currentChapter(useStudy.getState().completed).id
        : timer.chapter
    update({
      ...timer,
      chapter,
      deadline: deadline ? 0 : time + left * 1000,
      seconds: deadline ? Math.ceil((deadline - time) / 1000) : left,
    })
  }
  return (
    <section className="card">
      <div className="spread wrap">
        <h2 className="row">
          <Timer />
          Study timer
        </h2>
        <span className="pill" aria-live="polite">
          {focus ? 'Focus' : 'Break'}
        </span>
      </div>
      <div className="spread wrap my-4">
        <strong className="text-3xl tabular-nums" role="timer">
          {String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}
        </strong>
        <div className="row">
          <button className="primary" onClick={toggle}>
            {deadline ? 'Pause' : left === minutes * 60 ? 'Start' : 'Resume'}
          </button>
          <button
            aria-label="Reset timer"
            className="icon-btn"
            onClick={() => update(clockState(minutes, focus))}
          >
            <RotateCcw />
          </button>
        </div>
      </div>
      {!deadline && (
        <div className="row wrap">
          <button className="link" onClick={() => update(clockState(focus ? 5 : 25, !focus))}>
            {focus ? 'Take a break' : 'Back to focus'}
          </button>
          <label className="row text-sm ml-auto">
            <input
              key={minutes}
              className="field"
              style={{ width: 79, padding: 8 }}
              aria-label="Timer minutes"
              type="number"
              min="1"
              max="180"
              defaultValue={minutes}
              onBlur={(e) => {
                const value = Number(e.target.value)
                if (Number.isInteger(value) && value > 0 && value <= 180 && value !== minutes)
                  update(clockState(value, focus))
                else e.target.value = String(minutes)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur()
              }}
            />{' '}
            min
          </label>
        </div>
      )}
    </section>
  )
}

const icons = {
  Watch: CirclePlay,
  Read: BookText,
  Practice: CodeXml,
  Build: CodeXml,
  Review: ListChecks,
}
export function TaskRows({ items }: { items: ReturnType<typeof activities> }) {
  const { completed, toggle } = useStudy()
  return (
    <div className="task-list">
      {items.map((item) => {
        const Icon = icons[item.method as keyof typeof icons]
        const done = completed.includes(item.key)
        const url = chapterPath(Number(item.key.split('.')[0])) + '?topic=' + item.key
        return (
          <div key={item.key} className={'task ' + (done ? 'done' : '')}>
            {item.method === 'Review' ? (
              <Link className="tick" aria-label="Take quiz" to={url}>
                {done ? <Check size={15} /> : <CirclePlay color="var(--accent)" size={18} />}
              </Link>
            ) : (
              <button
                className="tick"
                aria-label={'Complete ' + item.name}
                aria-pressed={done}
                onClick={() => toggle(item.key)}
              >
                <Check size={15} />
              </button>
            )}
            <Link className="grow" to={url}>
              {item.name}
              <small>
                <Clock3 size={13} />
                {item.hours * 60} min
              </small>
            </Link>
            <span
              className={
                'pill method ' +
                (item.method === 'Watch' ? 'm0' : item.method === 'Read' ? '' : 'm2')
              }
            >
              <Icon size={15} />
              {item.method}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export function Planner() {
  const today = useToday()
  const { completed, goals, sessions, saveGoals } = useStudy()
  const chapter = currentChapter(completed)
  const list = (goals[today] ?? []).map((goal, i) => ({ ...goal, slot: goal.slot ?? i }))
  const [goal, setGoal] = useState('')
  const minutes = sessions.filter((s) => s.date === today).reduce((a, s) => a + s.minutes, 0)
  return (
    <>
      <section className="card">
        <div className="spread">
          <h2>Daily goals</h2>
          <span className="pill">
            {list.filter((g) => g.done).length} / {list.length} done
          </span>
        </div>
        <p className="muted mt-2">
          Choose up to three goals for{' '}
          {new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}.
        </p>
        {list.map((g, i) => (
          <div className={'task ' + (g.done ? 'done' : '')} key={i}>
            <button
              className="tick"
              aria-label={'Complete goal ' + g.label}
              aria-pressed={g.done}
              onClick={() =>
                saveGoals(
                  today,
                  list.map((item, j) => (i === j ? { ...item, done: !item.done } : item)),
                )
              }
            >
              <Check size={15} />
            </button>
            <p className="grow">{g.label}</p>
            <button
              className="icon-btn"
              aria-label={'Remove ' + g.label}
              onClick={() =>
                saveGoals(
                  today,
                  list.filter((_, j) => j !== i),
                )
              }
            >
              <Trash2 />
            </button>
          </div>
        ))}
        {list.length < 3 && (
          <form
            className="row mt-4"
            onSubmit={(e) => {
              e.preventDefault()
              if (!goal.trim() || list.length >= 3) return
              const slot = [0, 1, 2].find((n) => !list.some((g) => g.slot === n))
              saveGoals(today, [
                ...list,
                { label: goal.trim(), chapter: chapter.id, done: false, slot },
              ])
              setGoal('')
            }}
          >
            <input
              className="field"
              aria-label="New goal"
              maxLength={150}
              value={goal}
              placeholder="My next study goal"
              onChange={(e) => setGoal(e.target.value)}
            />
            <button className="primary" disabled={!goal.trim()}>
              <Plus /> Add
            </button>
          </form>
        )}
      </section>
      <div className="dashboard-grid items-start">
        <section className="card">
          <p className="muted mb-2">
            {months[chapter.month].name} · Week {chapter.week}
          </p>
          <h2>{chapter.title}</h2>
          <TaskRows items={activities(chapter.id)} />
          <Link to={chapterPath(chapter.id)} className="link">
            Open chapter <ArrowRight size={16} />
          </Link>
        </section>
        <div className="stack">
          <StudyTimer />
          <section className="card">
            <h2>{duration(minutes)} studied today</h2>
            <p className="muted mt-2">Only finished focus sessions count. Breaks are for rest.</p>
          </section>
        </div>
      </div>
    </>
  )
}
