import { expect, it } from 'vitest'
import { createBackup, parseBackup } from '../src/store/backup'
import { changed, empty } from '../src/store/records'

it('round-trips notes, chapter checks and reflections', () => {
  const state = {
    ...empty,
    ...changed(empty, '1.0', true),
    notes: { '1.0': { text: 'My note', updated: new Date().toISOString() } },
    reviews: { 1: ['One', 'Two', 'Three'] },
  }
  expect(parseBackup(createBackup(state, 'dark'))).toEqual({ data: state, theme: 'dark' })
})
it('rejects damaged, foreign or unsupported imports', () => {
  const sample = JSON.parse(createBackup(empty, 'light'))
  for (const bad of [
    null,
    [],
    { ...sample, version: 2 },
    { ...sample, theme: 'red' },
    { ...sample, data: { ...empty, completed: ['1.quiz'] } },
    { ...sample, data: { ...empty, timer: {} } },
    { ...sample, data: { ...empty, notes: { '1.0': null } } },
  ]) {
    expect(() => parseBackup(JSON.stringify(bad))).toThrow()
  }
})
