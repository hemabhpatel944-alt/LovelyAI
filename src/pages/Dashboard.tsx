import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, CheckSquare, ChartPie, Compass } from 'lucide-react'
import { TaskRows, StudyTimer, useToday } from './Planner'
import { duration } from '../store/records'
import { MonthTiles } from './Roadmap'
import { months, chapterPath } from '../data/course'
import { currentChapter, overall, countDone } from '../store/records'
import { useStudy, percentage } from '../store/study'
import { activities } from '../data/lessons'
import { Ring } from '../components/Progress'
import '../styles/dashboard.css'

export function Dashboard() {
  const { completed, history, sessions } = useStudy()
  const today = useToday()
  const chapter = currentChapter(completed)
  const percent = overall(completed)
  const tasks =
    percent === 100
      ? []
      : activities(chapter.id)
          .filter((t) => !completed.includes(t.key) || history[t.key]?.date === today)
          .slice(0, 3)
  return (
    <>
      <section className="hero">
        <img className="study" src="/study.svg" alt="Lumi the cloud studying on a laptop" />
        <div className="intro">
          <div className="hero-label">
            <BookOpen size={16} /> {months[chapter.month].name} <b>•</b> Week {chapter.week}
          </div>
          <h2>{chapter.title}</h2>
          <p>{chapter.goal}</p>
          <Link className="primary" to={chapterPath(chapter.id)}>
            {percent === 100
              ? 'Review course'
              : percentage(chapter.id, completed)
                ? 'Continue learning'
                : 'Start learning'}{' '}
            <ArrowRight />
          </Link>
        </div>
      </section>
      <div className="dashboard-grid">
        <section className="card task-card">
          <div className="spread">
            <h2 className="row">
              <CheckSquare />
              Today’s tasks
            </h2>
            <div className="pill">
              {tasks.length
                ? tasks.filter((t) => completed.includes(t.key)).length +
                  ' / ' +
                  tasks.length +
                  ' done'
                : 'All done'}
            </div>
          </div>
          {tasks.length ? (
            <TaskRows items={tasks} />
          ) : (
            <p className="my-8">All chapters complete. Revisit a lesson anytime.</p>
          )}
          <Link className="link" to="/planner">
            Open daily planner <ArrowRight size={16} />
          </Link>
        </section>
        <section className="card summary">
          <h2 className="row">
            <ChartPie />
            Course progress
          </h2>
          <div className="summary-stats">
            <Ring value={percent} />
            <div className="stack">
              <div>
                <b>{countDone(completed)} / 16</b>
                <small>Chapters</small>
              </div>
              <div>
                <b>{duration(sessions.reduce((a, s) => a + s.minutes, 0))}</b>
                <small>Time studied</small>
              </div>
            </div>
          </div>
          <Link className="link" to="/progress">
            View progress <ArrowRight size={16} />
          </Link>
        </section>
        <section className="card">
          <div className="spread">
            <h2 className="row">
              <Compass />
              Your roadmap
            </h2>
            <Link className="link" to="/roadmap">
              View all <ArrowRight size={16} />
            </Link>
          </div>
          <MonthTiles />
        </section>
        <StudyTimer />
      </div>
    </>
  )
}
