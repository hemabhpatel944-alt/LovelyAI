import { BookOpen, Coffee, Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useStudy } from '../store/study'
import { rewards } from '../store/rewards'
import { Bar } from './Progress'

export function Lumi() {
  const state = useStudy()
  const { rank, level, xp } = rewards(state)
  const studying = state.timer.deadline > 0
  const label = studying ? (state.timer.focus ? 'Focus time' : 'Rest time') : rank
  const Icon = studying ? (state.timer.focus ? BookOpen : Coffee) : Trophy
  return (
    <Link className="companion" to="/progress" aria-label={'Level ' + level + ' · ' + label}>
      <div className="row">
        <span className="lumi">
          <img src="/lumi.svg" width="42" alt="Lumi" />
          <svg viewBox="0 0 40 32" className="nightcap" aria-hidden="true">
            <path fill="#8356da" d="M3 24Q8-7 34 8Q24 9 27 24Z" />
            <path stroke="#f2edff" strokeWidth="6" strokeLinecap="round" d="M4 23Q15 20 27 23" />
            <circle cx="34" cy="9" r="4" fill="#fce087" />
          </svg>
        </span>
        <div>
          <b className="row">
            <Icon size={14} />
            Level {level}
          </b>
          <small>{label}</small>
        </div>
      </div>
      <Bar value={Math.floor((xp % 300) / 3)} />
    </Link>
  )
}
