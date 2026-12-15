import type { videos } from './videos'

export type Topic = {
  name: string
  subtopic: string
  method: 'Watch' | 'Read' | 'Practice' | 'Build'
  hours: number
  learn: string
  resources: [keyof typeof videos, keyof typeof videos]
}
export type Lesson = {
  topics: Topic[]
  practice: string
  project: string
  quiz: [statement: string, answer: boolean, explanation: string][]
}
export function topic(
  name: string,
  subtopic: string,
  method: Topic['method'],
  learn: string,
  resources: Topic['resources'],
  hours = 2,
): Topic {
  return { name, subtopic, method, hours, learn, resources }
}
