import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Trophy, Award, Lock, Heart, Flame, Timer } from 'lucide-react'
import { Bar } from './Progress'
import { useStudy } from '../store/study'
import { rewards } from '../store/rewards'
import { duration, streak } from '../store/records'

export function Achievements() {
  const state = useStudy()
  const { level, rank, xp, badges } = rewards(state)
  return (
    <>
      <section className="card stack">
        <div className="spread wrap">
          <h2 className="row">
            <Trophy />
            Level {level} · {rank}
          </h2>
          <span className="pill">{xp} XP</span>
        </div>
        <Bar value={Math.floor((xp % 300) / 3)} />
        <p>{300 - (xp % 300)} XP until the next level</p>
        <div className="spread wrap">
          <span className="row">
            <Flame color="#fa8634" />
            {streak(state)} day streak
          </span>
          <span className="row">
            <Timer />
            {duration(state.sessions.reduce((a, b) => a + b.minutes, 0))} studied
          </span>
        </div>
        <details>
          <summary>How to earn XP</summary>
          <p className="muted mt-3">
            Earn 10 for a topic, 15 per daily goal slot, 20 for a focus session, 30 for a practice
            task, 50 for passing a quiz and 100 for a mini project. Finish a chapter for 150, a
            month for 300 and RepoGuide for 1,000 more. You keep first-time rewards when revising.
          </p>
        </details>
      </section>
      <section className="card">
        <h2 className="row">
          <Award />
          Badges · {badges.filter((b) => b[2]).length}/{badges.length}
        </h2>
        <div className="grid sm:grid-cols-2 gap-4 mt-5">
          {badges.map(([name, how, won]) => (
            <div
              key={name}
              className={'row rounded-2xl p-4 ' + (won ? 'zone0' : 'bg-[var(--soft)] muted')}
            >
              {won ? <Award size={30} /> : <Lock size={20} />}
              <div>
                <strong>{name}</strong>
                <small className="block">{how}</small>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}

export function Celebration() {
  const reduced = useReducedMotion()
  const [message, setMessage] = useState('')
  useEffect(() => {
    let timeout: number
    const unsubscribe = useStudy.subscribe((next, prev) => {
      if (
        next.history === prev.history &&
        next.sessions === prev.sessions &&
        next.scores === prev.scores
      )
        return
      if (next.history !== prev.history && next.sessions !== prev.sessions) return
      const after = rewards(next),
        before = rewards(prev)
      const delta = after.xp - before.xp
      const badge = after.badges.find((b, i) => b[2] && !before.badges[i][2])
      const retry =
        next.scores !== prev.scores &&
        Object.entries(next.scores).some(
          ([id, results]) => results !== prev.scores[id] && (results.at(-1) ?? 5) < 4,
        )
      if (!badge && !delta && next.completed.length <= prev.completed.length && !retry) return
      const text = retry
        ? 'Review the hints and try again.'
        : badge
          ? 'Badge earned · ' + badge[0]
          : after.level > before.level
            ? 'Level ' + after.level + ' reached!'
            : delta >= 150
              ? 'Chapter complete!'
              : 'Nice work!'
      setMessage(text + (delta > 0 ? '  +' + delta + ' XP' : ''))
      window.clearTimeout(timeout)
      timeout = window.setTimeout(() => setMessage(''), 2800)
    })
    return () => {
      unsubscribe()
      window.clearTimeout(timeout)
    }
  }, [])
  return (
    <div role="status" className="toast" aria-live="polite">
      {message && (
        <div className="row">
          <motion.img
            src="/lumi.svg"
            alt=""
            width="47"
            animate={reduced ? {} : { y: [0, -10, 0, -4, 0], rotate: [0, 10, -5, 0] }}
          />
          {message}
          <Heart fill="#ff97b5" color="#ff97b5" size={18} />
        </div>
      )}
    </div>
  )
}
