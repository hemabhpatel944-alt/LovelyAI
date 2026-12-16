import { expect, it } from 'vitest'
import { concepts } from '../src/visuals/catalog'
import { diagramSchema } from '../src/visuals/diagram'
import { connector, layout } from '../src/visuals/layout'
import { newSession, parseSessions, serializeSessions } from '../src/visuals/sessions'
import { readRecords } from '../src/store/backup'
import { empty } from '../src/store/records'
import { diagram } from './visual-fixture'

it('keeps chapter, topic and subtopic keys distinct and migrates old study records', () => {
  expect(concepts.size).toBe(16 + 51 * 2)
  expect(concepts.get('1.0.sub')?.topicKey).toBe('1.0')
  const legacy: Partial<typeof empty> = { ...empty }
  delete legacy.viewed
  expect(readRecords(legacy).viewed).toEqual([])
  expect(() => readRecords({ ...empty, viewed: ['1.quiz'] })).toThrow()
})

it('rejects wrong diagram shapes, invalid references and unsupported animation instructions', () => {
  expect(diagramSchema.parse(diagram)).toEqual(diagram)
  const [first, second] = diagram.steps
  for (const change of [
    { id: second.id },
    { caption: 'One. Two. Three.' },
    { highlights: [] },
    { highlights: ['missing'] },
    { elements: [first.elements[0], first.elements[0]] },
    { connections: [{ ...first.connections[0], to: 'missing' }] },
    { elements: [{ ...first.elements[0], x: 123 }, first.elements[1]] },
    { animations: [{ ...first.animations[0], effect: 'flow' }] },
    { animations: [{ ...first.animations[0], duration: 99999 }] },
    { svg: '<script/>' },
  ]) {
    expect(
      diagramSchema.safeParse({ ...diagram, steps: [{ ...first, ...change }, second] }).success,
    ).toBe(false)
  }
})

it('validates backups and step bounds before importing', () => {
  const s = newSession(concepts.get('1.0')!, 'Beginner', diagram, 1)
  expect(parseSessions(serializeSessions([s]))).toEqual([s])
  for (const bad of [{ lastStep: 2 }, { chapterId: 3 }, { topicKey: 'made-up' }, { key: 'abc' }]) {
    expect(() => parseSessions(serializeSessions([s, { ...s, ...bad }]))).toThrow()
  }
})

it('separates coincident nodes and rotates a wide row on a small screen', () => {
  const elements = diagram.steps[1].elements
  const { nodes } = layout(elements, true)
  expect(new Set(nodes.map((n) => n.y)).size).toBe(3)
  expect(new Set(nodes.map((n) => n.x)).size).toBe(1)
  const crowded = layout(
    Array.from({ length: 9 }, () => elements[0]),
    false,
  ).nodes
  expect(new Set(crowded.map((n) => [n.x, n.y].join())).size).toBe(9)
  for (const from of crowded)
    for (const to of crowded) {
      if (from !== to) expect(connector(from, to, crowded)).not.toMatch(/NaN|Infinity/)
    }
})
