import { create } from 'zustand'
import { readRecords, snapshot } from './backup'
import { empty, storageKey, changed, type Records } from './records'
import { clockState, localDate, type Goal } from './records'
export { percentage } from './records'

export type Study = Records & {
  markViewed: (key: string) => void
  saveGoals: (day: string, goals: Goal[]) => void
  finishTimer: () => void
  storageError: boolean
  note: (key: string, text: string) => void
  toggle: (key: string) => void
  grade: (chapter: number, score: number) => void
}
function load() {
  try {
    const json = localStorage.getItem(storageKey)
    return {
      ...empty,
      ...(json ? readRecords({ reviews: {}, ...JSON.parse(json) }) : {}),
      storageError: false,
    }
  } catch {
    return { ...empty, storageError: true }
  }
}
export const useStudy = create<Study>((set) => ({
  ...load(),
  markViewed: (key) => set((s) => (s.viewed.includes(key) ? s : { viewed: [...s.viewed, key] })),
  saveGoals: (day, goals) =>
    set((s) => {
      const history = { ...s.history }
      for (const [i, goal] of goals.entries()) {
        if (goal.done)
          history['goal.' + day + '.' + (goal.slot ?? i)] ??= { date: day, chapter: goal.chapter }
      }
      return { goals: { ...s.goals, [day]: goals }, history }
    }),
  finishTimer: () =>
    set((s) => {
      const { deadline, focus, chapter, minutes } = s.timer
      if (!deadline || deadline > Date.now()) return s
      const session = { ended: deadline, minutes, chapter, date: localDate(new Date(deadline)) }
      return {
        sessions: focus ? [...s.sessions, session] : s.sessions,
        timer: clockState(focus ? 5 : 25, !focus, chapter),
      }
    }),
  note: (key, text) =>
    set((s) => {
      const notes = { ...s.notes }
      if (text) notes[key] = { text, updated: new Date().toISOString() }
      else delete notes[key]
      return { notes }
    }),
  toggle: (key) => set((s) => changed(s, key, !s.completed.includes(key))),
  grade: (id, score) =>
    set((s) => ({
      scores: { ...s.scores, [id]: [...(s.scores[id] ?? []), score] },
      ...(score >= 4 ? changed(s, id + '.quiz', true) : {}),
    })),
}))

useStudy.subscribe((state) => {
  if (state.storageError) return
  try {
    localStorage.setItem(storageKey, JSON.stringify(snapshot(state)))
  } catch {
    useStudy.setState({ storageError: true })
  }
})
