import { expect, it } from 'vitest'
import { empty, changed, percentage, streak, overall, allActivities } from '../src/store/records'
import { rewards } from '../src/store/rewards'
import { release } from '../src/data/release'

it('credits each topic once, including after undo', () => {
  let state = { ...empty, ...changed(empty, '1.0', true) }
  expect(percentage(1, state.completed)).toBe(11)
  state = { ...state, ...changed(state, '1.0', false) }
  expect(overall(state.completed)).toBe(0)
  state = { ...state, ...changed(state, '1.0', true) }
  expect(rewards(state).xp).toBe(10)
})
it('retains the streak through today until a full day is missed', () => {
  const history = {
    '1.0': { date: '2026-01-31', chapter: 1 },
    '1.1': { date: '2026-02-01', chapter: 1 },
  }
  expect(streak({ ...empty, history }, new Date(2026, 1, 2))).toBe(2)
  expect(streak({ ...empty, history }, new Date(2026, 1, 3))).toBe(0)
})
it('requires verified release tasks for the capstone award', () => {
  let state = empty
  for (const item of allActivities) state = { ...state, ...changed(state, item.key, true) }
  expect(overall(state.completed)).toBe(100)
  const before = rewards(state)
  expect(before.badges.at(-1)?.[2]).toBe(false)
  for (const i of release.keys()) state = { ...state, ...changed(state, 'release.' + i, true) }
  expect(rewards(state).xp).toBe(before.xp + 1000)
})
