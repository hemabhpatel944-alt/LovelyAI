import { january } from './january'
import { february } from './february'
import { march } from './march'
import { april } from './april'
import { type Lesson } from './model'

export const lessons: Record<number, Lesson> = { ...january, ...february, ...march, ...april }

export function activities(id: number) {
  return [
    ...lessons[id].topics.map((t, i) => ({
      key: id + '.' + i,
      name: t.name,
      method: t.method,
      hours: t.hours,
    })),
    { key: id + '.practice', name: 'Practice task', method: 'Practice', hours: 0.5 },
    { key: id + '.project', name: 'Mini project', method: 'Build', hours: 1.5 },
    { key: id + '.quiz', name: 'Chapter quiz', method: 'Review', hours: 0.5 },
  ]
}
