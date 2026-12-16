import { release } from '../data/release'
import { allActivities, empty, type Records } from './records'

const topicKeys = new Set(allActivities.filter((t) => /\.\d+$/.test(t.key)).map((t) => t.key))
const keys = new Set([...allActivities.map((t) => t.key), ...release.map((_, i) => 'release.' + i)])
const isChapter = (n: number) => Number.isInteger(n) && n >= 1 && n <= 16
const day = (v: string) =>
  typeof v === 'string' &&
  /^\d{4}-\d\d-\d\d$/.test(v) &&
  Number.isFinite(Date.parse(v)) &&
  new Date(v).toISOString().slice(0, 10) === v
const isText = (v: string) => typeof v === 'string' && v.length <= 10000
function object(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v)
}
function check(value: unknown): asserts value {
  if (!value) throw Error('This file has incomplete or invalid LovelyAI data.')
}

// Keep functions and temporary UI state out of both storage and downloads.
export function snapshot(s: Records) {
  return Object.fromEntries(
    Object.keys(empty).map((key) => [key, s[key as keyof Records]]),
  ) as Records
}

export function readRecords(input: unknown): Records {
  check(object(input))
  const data = { viewed: [], ...input } as unknown as Records
  check(Array.isArray(data.viewed) && data.viewed.every((key) => topicKeys.has(key)))
  check(new Set(data.viewed).size === data.viewed.length)
  for (const field of [data.notes, data.scores, data.reviews, data.goals, data.history, data.timer])
    check(object(field))
  check(Array.isArray(data.completed) && data.completed.every((k) => keys.has(k)))
  check(new Set(data.completed).size === data.completed.length)
  for (const [key, n] of Object.entries(data.notes)) {
    check(
      topicKeys.has(key) &&
        n &&
        isText(n.text) &&
        typeof n.updated === 'string' &&
        Number.isFinite(Date.parse(n.updated)),
    )
  }
  for (const [key, list] of Object.entries(data.scores)) {
    check(
      isChapter(Number(key)) &&
        String(Number(key)) === key &&
        Array.isArray(list) &&
        list.length <= 10000,
    )
    check(list.every((item) => Number.isInteger(item) && item >= 0 && item <= 5))
  }
  for (const [key, answers] of Object.entries(data.reviews)) {
    check(
      isChapter(Number(key)) &&
        Array.isArray(answers) &&
        answers.length === 3 &&
        answers.every(isText),
    )
  }
  for (const [key, list] of Object.entries(data.goals)) {
    check(day(key) && Array.isArray(list) && list.length <= 3)
    check(
      list.every(
        (g) =>
          g &&
          isText(g.label) &&
          g.label.length <= 150 &&
          isChapter(g.chapter) &&
          typeof g.done === 'boolean' &&
          (g.slot === undefined || [0, 1, 2].includes(g.slot)),
      ),
    )
  }
  for (const [key, entry] of Object.entries(data.history)) {
    check(entry && day(entry.date) && isChapter(entry.chapter))
    check(
      keys.has(key) ||
        (/^goal\.\d{4}-\d\d-\d\d\.[012]$/.test(key) && key.split('.')[1] === entry.date),
    )
  }
  check(
    data.completed.every(
      (k) =>
        data.history[k] &&
        (!k.endsWith('.quiz') || data.scores[k.split('.')[0]]?.some((n) => n >= 4)),
    ),
  )
  const minutes = (n: number) => Number.isInteger(n) && n >= 1 && n <= 180
  check(
    Array.isArray(data.sessions) &&
      data.sessions.every(
        (s) =>
          s &&
          isChapter(s.chapter) &&
          day(s.date) &&
          minutes(s.minutes) &&
          Number.isSafeInteger(s.ended),
      ),
  )
  const t = data.timer
  check(minutes(t.minutes) && typeof t.focus === 'boolean' && isChapter(t.chapter))
  check(Number.isInteger(t.seconds) && t.seconds >= 0 && t.seconds <= t.minutes * 60)
  check(
    Number.isSafeInteger(t.deadline) && t.deadline >= 0 && t.deadline <= Date.now() + 181 * 60000,
  )
  return snapshot(data)
}

export function createBackup(s: Records, theme: 'light' | 'dark') {
  return JSON.stringify(
    { app: 'LovelyAI', version: 1, exportedAt: new Date().toISOString(), theme, data: snapshot(s) },
    null,
    2,
  )
}
export function parseBackup(json: string) {
  const file: unknown = JSON.parse(json)
  check(
    object(file) &&
      file.app === 'LovelyAI' &&
      file.version === 1 &&
      (file.theme === 'light' || file.theme === 'dark'),
  )
  const theme: 'dark' | 'light' = file.theme
  return { data: readRecords(file.data), theme }
}
