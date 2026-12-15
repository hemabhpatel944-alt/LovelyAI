import type { Records } from './records'
import { chapters } from '../data/course'
import { activities } from '../data/lessons'
import { release } from '../data/release'

function longestStreak(s: Records) {
  const dates = new Set([
    ...Object.values(s.history).map((e) => e.date),
    ...s.sessions.map((e) => e.date),
  ])
  let previous = 0,
    run = 0,
    best = 0
  for (const day of [...dates].sort()) {
    const date = Date.parse(day)
    run = date - previous === 86400000 ? run + 1 : 1
    previous = date
    best = Math.max(best, run)
  }
  return best
}

export function rewards(s: Records) {
  const perChapter = Array<number>(17).fill(0)
  const keys = Object.keys(s.history)
  // Each activity has one history entry, even if the learner revisits a task.
  for (const key of keys) {
    const points = key.startsWith('goal.')
      ? 15
      : key.startsWith('release.')
        ? 0
        : key.endsWith('.practice')
          ? 30
          : key.endsWith('.project')
            ? 100
            : key.endsWith('.quiz')
              ? 50
              : 10
    perChapter[s.history[key].chapter] += points
  }
  s.sessions.forEach((session) => (perChapter[session.chapter] += 20))
  const finished = chapters.map((c) => activities(c.id).every((t) => s.history[t.key]))
  finished.forEach((done, i) => {
    if (done) perChapter[i + 1] += 150
  })
  const months = [0, 1, 2, 3].map((m) => finished.slice(m * 4, m * 4 + 4).every(Boolean))
  months.forEach((done, i) => {
    if (done) perChapter[(i + 1) * 4] += 300
  })
  const shipped = months[3] && release.every((_, i) => s.history['release.' + i])
  if (shipped) perChapter[16] += 1000
  const xp = perChapter.reduce((a, b) => a + b, 0)
  const level = Math.floor(xp / 300) + 1
  const rank = [
    'Curious Beginner',
    'Python Explorer',
    'ML Learner',
    'AI Builder',
    'AI Engineer',
    'Production Builder',
  ][Math.min(5, Math.floor(level / 5))]
  const badges: [string, string, boolean][] = [
    ['First step', 'Complete a topic', keys.some((k) => /^\d+\.\d+$/.test(k))],
    ['Consistent learner', 'Study for seven days in a row', longestStreak(s) >= 7],
    ['Python explorer', 'Finish January', months[0]],
    ['Neural thinker', 'Finish February', months[1]],
    ['Agent builder', 'Finish March', months[2]],
    [
      'Perfect score',
      'Get all five quiz answers right',
      Object.values(s.scores).some((list) => list.includes(5)),
    ],
    ['Project creator', 'Complete a mini project', keys.some((k) => k.endsWith('.project'))],
    ['Shipped it', 'Complete April and the release checklist', shipped],
  ]
  return { xp, perChapter, level, rank, badges }
}
