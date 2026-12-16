import Dexie, { type Table } from 'dexie'
import { z } from 'zod'
import { concepts, levels, type Concept, type Difficulty } from './catalog'
import { diagramSchema, type Diagram } from './diagram'

const sessionSchema = z
  .strictObject({
    id: z.uuid(),
    chapterId: z.int().positive(),
    topicKey: z.string(),
    topicName: z.string().min(1).max(300),
    title: z.string().trim().min(1).max(100),
    difficulty: z.enum(levels),
    version: z.int().positive().max(2147483647),
    diagram: diagramSchema,
    lastStep: z.int().nonnegative(),
    favorite: z.boolean(),
    createdAt: z.int().nonnegative().max(8640000000000000),
    lastViewedAt: z.int().nonnegative().max(8640000000000000),
    sizeBytes: z.int().nonnegative(),
  })
  .refine(
    (s) =>
      concepts.get(s.topicKey)?.chapterId === s.chapterId && s.lastStep < s.diagram.steps.length,
  )

export type VisualSession = z.infer<typeof sessionSchema>
const backupSchema = z.strictObject({
  app: z.literal('LovelyAI Visuals'),
  version: z.literal(1),
  sessions: z.array(sessionSchema).min(1),
})

// Open lazily so denied browser storage never prevents the rest of the app loading.
let table: Table<VisualSession, string> | undefined
function sessions() {
  if (!table) {
    const db = new Dexie('lovelyai-visuals')
    db.version(1).stores({ sessions: 'id, chapterId, topicKey, &[topicKey+version], lastViewedAt' })
    table = db.table<VisualSession, string>('sessions')
  }
  return table
}

function measured(s: VisualSession): VisualSession {
  const sizeBytes = new Blob([JSON.stringify({ ...s, sizeBytes: 0 })]).size
  return { ...s, sizeBytes }
}

export function newSession(
  concept: Concept,
  difficulty: Difficulty,
  diagram: Diagram,
  version: number,
) {
  const now = Date.now()
  return measured({
    id: crypto.randomUUID(),
    chapterId: concept.chapterId,
    topicKey: concept.key,
    topicName: concept.name,
    title: diagram.title,
    difficulty,
    version,
    diagram,
    lastStep: 0,
    favorite: false,
    createdAt: now,
    lastViewedAt: now,
    sizeBytes: 0,
  })
}

export async function listSessions(key?: string) {
  const store = sessions()
  const records = key
    ? await store.where('topicKey').equals(key).toArray()
    : await store.orderBy('lastViewedAt').reverse().toArray()
  return records.map((s) => sessionSchema.parse(s))
}

// Assign version numbers inside the write transaction, including concurrent tabs
// and imports from another browser where the same version may already exist.
export async function addSessions(records: VisualSession[]) {
  const store = sessions()
  return store.db.transaction('rw', store, async () => {
    const added: VisualSession[] = []
    for (const record of records) {
      if (await store.get(record.id)) continue
      const versions = store.where('[topicKey+version]')
      let version = record.version
      if (await versions.equals([record.topicKey, version]).first()) {
        const latest = await store
          .where('[topicKey+version]')
          .between([record.topicKey, 0], [record.topicKey, Infinity])
          .last()
        version = (latest?.version ?? 0) + 1
      }
      const next = measured(sessionSchema.parse({ ...record, version }))
      await store.add(next)
      added.push(next)
    }
    return added
  })
}

type Edits = Partial<Pick<VisualSession, 'lastStep' | 'lastViewedAt' | 'title' | 'favorite'>>
export async function updateSession(id: string, edits: Edits) {
  const store = sessions()
  await store.db.transaction('rw', store, async () => {
    const current = await store.get(id)
    if (!current) throw new Error('Session removed')
    await store.put(measured({ ...current, ...edits }))
  })
}

export async function removeSession(id: string) {
  await sessions().delete(id)
}
export async function clearSessions() {
  await sessions().clear()
}

export function storageMessage(error: unknown) {
  if (error instanceof z.ZodError)
    return 'A saved diagram is damaged. Restore a valid backup from My Sessions.'
  if (error instanceof Error && error.message === 'Session removed')
    return 'This session was removed in another tab.'
  if (error instanceof Error && /quota|full/i.test(error.name + error.message))
    return 'Browser storage is full. Export a backup and free some space in My Sessions.'
  return 'Can’t access browser storage. Check site permissions or try a regular window outside private browsing.'
}

export function serializeSessions(records: VisualSession[]) {
  return JSON.stringify({ app: 'LovelyAI Visuals', version: 1, sessions: records })
}
export function parseSessions(json: string) {
  return backupSchema.parse(JSON.parse(json)).sessions.map(measured)
}

export function exportSessions(records: VisualSession[]) {
  const link = document.createElement('a')
  const json = serializeSessions(records)
  link.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
  link.download = 'LovelyAI-visuals-' + new Date().toISOString().slice(0, 10) + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
