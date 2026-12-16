import { chapters } from '../data/course'
import { activities } from '../data/lessons'

export type Event = { date: string; chapter: number }
export type Note = { text: string; updated: string }
export type Goal = { label: string; done: boolean; chapter: number; slot?: number }
export type Session = Event & { minutes: number; ended: number }
export function clockState(minutes = 25, focus = true, chapter = 1) {
  return { minutes, focus, chapter, seconds: minutes * 60, deadline: 0 }
}
export type Records = {
  viewed: string[]
  reviews: Record<string, string[]>
  goals: Record<string, Goal[]>
  sessions: Session[]
  timer: ReturnType<typeof clockState>
  completed: string[]
  scores: Record<string, number[]>
  notes: Record<string, Note>
  history: Record<string, Event>
}
export const empty: Records = {
  viewed: [],
  completed: [],
  scores: {},
  notes: {},
  history: {},
  goals: {},
  sessions: [],
  timer: clockState(),
  reviews: {},
}
export const storageKey = 'lovelyai.study.v1'
export const allActivities = chapters.flatMap((c) => activities(c.id))
export const localDate = (date = new Date()) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
export function percentage(id: number, done: string[]) {
  const list = activities(id)
  return Math.floor((100 * list.filter((t) => done.includes(t.key)).length) / list.length)
}
export function overall(done: string[], month?: number) {
  const items =
    month === undefined
      ? allActivities
      : chapters.filter((c) => c.month === month).flatMap((c) => activities(c.id))
  return Math.floor((100 * items.filter((t) => done.includes(t.key)).length) / items.length)
}
export const currentChapter = (done: string[]) =>
  chapters.find((c) => percentage(c.id, done) < 100) ?? chapters[15]
export function duration(minutes: number) {
  return minutes >= 60
    ? Math.floor(minutes / 60) + 'h' + (minutes % 60 ? ' ' + (minutes % 60) + 'm' : '')
    : minutes + 'm'
}
export function streak(s: Records, now = new Date()) {
  const days = new Set([
    ...Object.values(s.history).map((item) => item.date),
    ...s.sessions.map((item) => item.date),
  ])
  const date = new Date(now)
  if (!days.has(localDate(date))) date.setDate(date.getDate() - 1)
  let count = 0
  while (days.has(localDate(date))) {
    count++
    date.setDate(date.getDate() - 1)
  }
  return count
}
export const countDone = (done: string[]) =>
  chapters.filter((c) => percentage(c.id, done) === 100).length

export function changed(s: Records, key: string, checked: boolean) {
  if (!checked) return { completed: s.completed.filter((item) => item !== key) }
  const completed = [...new Set([...s.completed, key])]
  const id = key.startsWith('release.') ? 16 : Number(key.split('.')[0])
  const history = { ...s.history }
  history[key] ??= { date: localDate(), chapter: id }
  return { completed, history }
}
