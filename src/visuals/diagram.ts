import { z } from 'zod'

const id = z.string().regex(/^[a-zA-Z0-9_-]{1,40}$/)
const label = (max: number) => z.string().trim().min(1).max(max)
const position = z.number().min(0).max(100)
const element = z.strictObject({
  id,
  type: z.enum(['box', 'circle', 'diamond', 'database', 'icon', 'text', 'container']),
  label: label(32),
  x: position,
  y: position,
  color: z.enum(['pink', 'mint', 'purple', 'peach', 'blue']),
})
const connection = z.strictObject({ id, from: id, to: id, type: z.enum(['arrow', 'line']) })
const animation = z.strictObject({
  target: id,
  effect: z.enum(['fade', 'slide', 'pop', 'pulse', 'draw', 'flow']),
  duration: z.int().min(100).max(3000),
  delay: z.int().min(0).max(3000),
})

const step = z
  .strictObject({
    id,
    caption: label(260).refine(
      (s) => s.split(/[.!?]+(?:\s+|$)/).filter(Boolean).length <= 2,
      'Use one or two sentences per caption',
    ),
    elements: z.array(element).min(1).max(9),
    connections: z.array(connection).max(14),
    highlights: z.array(id).min(1).max(23),
    animations: z.array(animation).min(1).max(23),
  })
  .refine((s) => {
    const nodes = new Set(s.elements.map((e) => e.id))
    const targets = new Set([...nodes, ...s.connections.map((c) => c.id)])
    return (
      targets.size === s.elements.length + s.connections.length &&
      s.connections.every((c) => c.from !== c.to && nodes.has(c.from) && nodes.has(c.to)) &&
      s.highlights.every((h) => targets.has(h)) &&
      new Set(s.animations.map((a) => a.target)).size === s.animations.length &&
      s.animations.every(
        (a) =>
          targets.has(a.target) &&
          (nodes.has(a.target)
            ? !['draw', 'flow'].includes(a.effect)
            : ['draw', 'flow', 'fade', 'pulse'].includes(a.effect)),
      )
    )
  }, 'Use unique IDs, valid references and one compatible animation per animated target')

export const diagramSchema = z
  .strictObject({
    schemaVersion: z.literal(1),
    title: label(100),
    steps: z.array(step).min(2).max(12),
  })
  .refine((d) => new Set(d.steps.map((s) => s.id)).size === d.steps.length, 'Use unique step IDs')

export type Diagram = z.infer<typeof diagramSchema>
export type Step = Diagram['steps'][number]
export type VisualNode = Step['elements'][number]
export type Animation = Step['animations'][number]
